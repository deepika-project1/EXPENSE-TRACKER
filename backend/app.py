from flask import Flask, request, jsonify
from flask_cors import CORS
import sqlite3

app = Flask(__name__)
CORS(app)

DATABASE = "backend/expense.db"


def get_db_connection():
    conn = sqlite3.connect(DATABASE)
    conn.row_factory = sqlite3.Row
    return conn


# Create Table Automatically
conn = sqlite3.connect(DATABASE)

cursor = conn.cursor()

cursor.execute("""
CREATE TABLE IF NOT EXISTS transactions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    type TEXT NOT NULL,
    amount REAL NOT NULL,
    category TEXT NOT NULL,
    date TEXT NOT NULL
)
""")

conn.commit()
conn.close()


@app.route("/")
def home():
    return "Expense Tracker Backend Running Successfully!"


# GET ALL TRANSACTIONS
@app.route("/transactions", methods=["GET"])
def get_transactions():

    conn = get_db_connection()

    transactions = conn.execute(
        "SELECT * FROM transactions"
    ).fetchall()

    conn.close()

    return jsonify([dict(row) for row in transactions])


# ADD TRANSACTION
@app.route("/transactions", methods=["POST"])
def add_transaction():

    data = request.json

    conn = get_db_connection()

    conn.execute(
        """
        INSERT INTO transactions
        (type, amount, category, date)
        VALUES (?, ?, ?, ?)
        """,
        (
            data["type"],
            data["amount"],
            data["category"],
            data["date"]
        )
    )

    conn.commit()
    conn.close()

    return jsonify({
        "message": "Transaction Added Successfully"
    })


# UPDATE TRANSACTION
@app.route("/transactions/<int:id>", methods=["PUT"])
def update_transaction(id):

    data = request.json

    conn = get_db_connection()

    conn.execute(
        """
        UPDATE transactions
        SET type=?, amount=?, category=?, date=?
        WHERE id=?
        """,
        (
            data["type"],
            data["amount"],
            data["category"],
            data["date"],
            id
        )
    )

    conn.commit()
    conn.close()

    return jsonify({
        "message": "Transaction Updated Successfully"
    })


# DELETE TRANSACTION
@app.route("/transactions/<int:id>", methods=["DELETE"])
def delete_transaction(id):

    conn = get_db_connection()

    conn.execute(
        "DELETE FROM transactions WHERE id=?",
        (id,)
    )

    conn.commit()
    conn.close()

    return jsonify({
        "message": "Transaction Deleted Successfully"
    })


if __name__ == "__main__":
    app.run(debug=True)