import json
import os
import sqlite3
from http.server import BaseHTTPRequestHandler, HTTPServer
from urllib.parse import parse_qs, urlparse

DB_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), "despesas.db")
STATIC_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "static")


def get_db_connection():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    """Inicializa o banco de dados SQLite com tabelas de perfil/orçamento e despesas."""
    conn = get_db_connection()
    cursor = conn.cursor()

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS orcamento_mensal (
            mes TEXT PRIMARY KEY,
            nome TEXT NOT NULL DEFAULT '',
            salario REAL NOT NULL DEFAULT 0.0
        )
    """)

    cursor.execute("PRAGMA table_info(orcamento_mensal)")
    colunas = [col["name"] for col in cursor.fetchall()]
    if "nome" not in colunas:
        cursor.execute("ALTER TABLE orcamento_mensal ADD COLUMN nome TEXT NOT NULL DEFAULT ''")

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS despesas (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            mes TEXT NOT NULL,
            descricao TEXT NOT NULL,
            categoria TEXT NOT NULL,
            valor REAL NOT NULL,
            data TEXT NOT NULL,
            status TEXT NOT NULL DEFAULT 'Não Pago'
        )
    """)

    conn.commit()
    conn.close()


class DespesasRequestHandler(BaseHTTPRequestHandler):
    """Servidor HTTP em Python para servir o Front-end e a API REST integrada ao SQLite."""

    def _send_json(self, data, status=200):
        body = json.dumps(data, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def _read_json_body(self):
        content_length = int(self.headers.get("Content-Length", 0))
        if content_length == 0:
            return {}
        raw = self.rfile.read(content_length).decode("utf-8")
        return json.loads(raw)

    def _serve_static_file(self, filename, content_type):
        filepath = os.path.join(STATIC_DIR, filename)
        if not os.path.exists(filepath):
            self.send_error(404, "Arquivo não encontrado")
            return
        with open(filepath, "rb") as f:
            content = f.read()
        self.send_response(200)
        self.send_header("Content-Type", content_type)
        self.send_header("Content-Length", str(len(content)))
        self.end_headers()
        self.wfile.write(content)

    def do_GET(self):
        parsed = urlparse(self.path)
        path = parsed.path
        query = parse_qs(parsed.query)

        if path == "/" or path == "/index.html":
            return self._serve_static_file("index.html", "text/html; charset=utf-8")
        elif path == "/style.css":
            return self._serve_static_file("style.css", "text/css; charset=utf-8")
        elif path == "/script.js":
            return self._serve_static_file("script.js", "application/javascript; charset=utf-8")

        if path == "/api/dados":
            mes = query.get("mes", ["2026-11"])[0]
            categoria_filtro = query.get("categoria", ["Todas"])[0]

            conn = get_db_connection()
            cursor = conn.cursor()

            cursor.execute("SELECT nome, salario FROM orcamento_mensal WHERE mes = ?", (mes,))
            row_sal = cursor.fetchone()
            nome = row_sal["nome"] if row_sal and row_sal["nome"] else ""
            salario = float(row_sal["salario"]) if row_sal else 0.0

            if not nome or salario == 0.0:
                cursor.execute("SELECT nome, salario FROM orcamento_mensal ORDER BY mes DESC LIMIT 1")
                ultimo_reg = cursor.fetchone()
                if ultimo_reg:
                    if not nome:
                        nome = ultimo_reg["nome"]
                    if salario == 0.0:
                        salario = float(ultimo_reg["salario"])

            cursor.execute(
                "SELECT * FROM despesas ORDER BY CAST(data AS INTEGER) ASC, id DESC"
            )
            todas_despesas = [dict(r) for r in cursor.fetchall()]

            total_gastos = sum(d["valor"] for d in todas_despesas)
            total_pago = sum(d["valor"] for d in todas_despesas if d["status"] == "Pago")
            total_pendente = sum(d["valor"] for d in todas_despesas if d["status"] != "Pago")
            saldo_restante = salario - total_gastos
            percentual_comprometido = (total_gastos / salario * 100) if salario > 0 else 0.0

            por_categoria = {}
            for d in todas_despesas:
                cat = d["categoria"]
                por_categoria[cat] = por_categoria.get(cat, 0.0) + d["valor"]

            if categoria_filtro and categoria_filtro != "Todas":
                despesas_exibidas = [d for d in todas_despesas if d["categoria"] == categoria_filtro]
            else:
                despesas_exibidas = todas_despesas

            conn.close()

            return self._send_json({
                "mes": mes,
                "nome": nome,
                "salario": salario,
                "resumo": {
                    "total_gastos": round(total_gastos, 2),
                    "total_pago": round(total_pago, 2),
                    "total_pendente": round(total_pendente, 2),
                    "saldo_restante": round(saldo_restante, 2),
                    "percentual_comprometido": round(percentual_comprometido, 1),
                },
                "por_categoria": por_categoria,
                "despesas": despesas_exibidas,
            })

        self.send_error(404, "Rota não encontrada")

    def do_POST(self):
        parsed = urlparse(self.path)
        path = parsed.path

        try:
            body = self._read_json_body()
        except Exception:
            return self._send_json({"erro": "JSON inválido."}, status=400)

        if path == "/api/salario":
            mes = str(body.get("mes", "")).strip()
            nome = str(body.get("nome", "")).strip()
            try:
                salario = float(body.get("salario", 0))
            except (ValueError, TypeError):
                return self._send_json({"erro": "Valor de renda inválido."}, status=400)

            if not mes or salario < 0:
                return self._send_json(
                    {"erro": "Informe um mês válido e uma renda maior ou igual a zero."},
                    status=400,
                )

            conn = get_db_connection()
            cursor = conn.cursor()
            cursor.execute(
                """
                INSERT INTO orcamento_mensal (mes, nome, salario)
                VALUES (?, ?, ?)
                ON CONFLICT(mes) DO UPDATE SET
                    nome = CASE WHEN excluded.nome != '' THEN excluded.nome ELSE orcamento_mensal.nome END,
                    salario = excluded.salario
                """,
                (mes, nome, salario),
            )
            conn.commit()
            conn.close()
            return self._send_json({
                "mensagem": "Dados atualizados com sucesso!",
                "nome": nome,
                "salario": salario,
            })

        if path == "/api/despesas":
            mes = str(body.get("mes", "")).strip()
            descricao = str(body.get("descricao", "")).strip()
            categoria = str(body.get("categoria", "")).strip()
            data = str(body.get("data", "")).strip()
            status = str(body.get("status", "Não Pago")).strip()

            try:
                valor = float(body.get("valor", 0))
            except (ValueError, TypeError):
                return self._send_json({"erro": "Valor da despesa inválido."}, status=400)

            if not mes or not descricao or not categoria or not data or valor <= 0:
                return self._send_json(
                    {"erro": "Preencha todos os campos e informe um valor maior que zero."},
                    status=400,
                )

            conn = get_db_connection()
            cursor = conn.cursor()
            cursor.execute(
                """
                INSERT INTO despesas (mes, descricao, categoria, valor, data, status)
                VALUES (?, ?, ?, ?, ?, ?)
                """,
                (mes, descricao, categoria, valor, data, status),
            )
            novo_id = cursor.lastrowid
            conn.commit()
            conn.close()
            return self._send_json(
                {"mensagem": "Gasto adicionado com sucesso!", "id": novo_id},
                status=201,
            )

        self.send_error(404, "Rota não encontrada")

    def do_PUT(self):
        parsed = urlparse(self.path)
        path = parsed.path

        if path.startswith("/api/despesas/"):
            try:
                despesa_id = int(path.split("/")[-1])
                body = self._read_json_body()
            except ValueError:
                return self._send_json({"erro": "ID ou corpo inválido."}, status=400)

            descricao = str(body.get("descricao", "")).strip()
            categoria = str(body.get("categoria", "")).strip()
            data = str(body.get("data", "")).strip()
            status = str(body.get("status", "Não Pago")).strip()

            try:
                valor = float(body.get("valor", 0))
            except (ValueError, TypeError):
                return self._send_json({"erro": "Valor inválido."}, status=400)

            if not descricao or not categoria or not data or valor <= 0:
                return self._send_json(
                    {"erro": "Todos os campos são obrigatórios e o valor deve ser positivo."},
                    status=400,
                )

            conn = get_db_connection()
            cursor = conn.cursor()
            cursor.execute(
                """
                UPDATE despesas
                SET descricao = ?, categoria = ?, valor = ?, data = ?, status = ?
                WHERE id = ?
                """,
                (descricao, categoria, valor, data, status, despesa_id),
            )
            conn.commit()
            atualizados = cursor.rowcount
            conn.close()

            if atualizados == 0:
                return self._send_json({"erro": "Gasto não encontrado."}, status=404)

            return self._send_json({"mensagem": "Gasto atualizado com sucesso!"})

        self.send_error(404, "Rota não encontrada")

    def do_DELETE(self):
        parsed = urlparse(self.path)
        path = parsed.path

        if path.startswith("/api/despesas/"):
            try:
                despesa_id = int(path.split("/")[-1])
            except ValueError:
                return self._send_json({"erro": "ID inválido."}, status=400)

            conn = get_db_connection()
            cursor = conn.cursor()
            cursor.execute("DELETE FROM despesas WHERE id = ?", (despesa_id,))
            conn.commit()
            removidos = cursor.rowcount
            conn.close()

            if removidos == 0:
                return self._send_json({"erro": "Gasto não encontrado."}, status=404)

            return self._send_json({"mensagem": "Gasto excluído com sucesso!"})

        self.send_error(404, "Rota não encontrada")

    def log_message(self, format, *args):
        print(f"[Servidor] {self.address_string()} - {format % args}")


def run_server(port=8000):
    init_db()
    server_address = ("127.0.0.1", port)
    httpd = HTTPServer(server_address, DespesasRequestHandler)
    print("=" * 60)
    print(f" Servidor iniciado com sucesso!")
    print(f" Acesse no navegador: http://localhost:{port}")
    print(" Pressione Ctrl+C para encerrar.")
    print("=" * 60)
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        print("\nEncerrando o servidor...")
        httpd.server_close()


if __name__ == "__main__":
    run_server()
