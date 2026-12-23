from flask import Flask, request, jsonify
import uuid

app = Flask(__name__)

# In-memory storage
registered_clients = {}
data_partitions = [
    "dav_swa",  # Kidaw'ida - Kiswahili
    "kln_swa",  # Kalenjin - Kiswahili
    "luo_swa",  # Dholuo - Kiswahili
]

def assign_partition(client_index):
    """Assign a data partition to a client."""
    return data_partitions[client_index % len(data_partitions)]

@app.route('/register', methods=['POST'])
def register_client():
    data = request.get_json()

    # Check if required field exists
    if not data or 'client_name' not in data:
        return jsonify({
            "error": "client_name is required"
        }), 400

    client_name = data['client_name']

    # Check for duplicate registration
    for cid, info in registered_clients.items():
        if info['client_name'] == client_name:
            return jsonify({
                "error": f"Client '{client_name}' is already registered",
                "client_id": cid
            }), 409

    # Generate unique client ID
    client_id = str(uuid.uuid4())

    # Assign data partition
    partition = assign_partition(len(registered_clients))

    # Store client info
    registered_clients[client_id] = {
        "client_name": client_name,
        "partition": partition,
        "status": "active"
    }

    return jsonify({
        "message": "Registration successful",
        "client_id": client_id,
        "partition": partition,
        "status": "active"
    }), 200

@app.route('/clients', methods=['GET'])
def get_clients():
    """View all registered clients."""
    return jsonify({
        "total_clients": len(registered_clients),
        "clients": registered_clients
    }), 200

# SBFLT-25: export experiment results (CSV / JSON)
import csv
import io
import json
import os
import sys
from flask import Response

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from server.round_manager import RoundManager

round_manager = RoundManager()


def export_config():
    return {
        "min_clients": getattr(round_manager, "min_clients", None),
        "max_rounds": getattr(round_manager, "max_rounds", None),
    }


def export_rows():
    rows = []
    for r in round_manager.all_rounds:
        row = r.get_summary()
        row["participating_clients"] = ";".join(str(c) for c in r.submitted_clients)
        rows.append(row)
    return rows


def download(body, mimetype, filename):
    return Response(body, mimetype=mimetype,
                    headers={"Content-Disposition": f"attachment; filename={filename}"})


@app.route('/api/export/csv', methods=['GET'])
def export_csv():
    columns = ["round_number", "state", "global_accuracy", "global_loss",
               "registered_clients", "submitted_clients", "participating_clients",
               "duration", "start_time", "end_time", "min_clients", "max_rounds"]
    out = io.StringIO()
    writer = csv.DictWriter(out, fieldnames=columns, extrasaction="ignore")
    writer.writeheader()
    for row in export_rows():
        writer.writerow({**export_config(), **row})
    return download(out.getvalue(), "text/csv", "experiment_results.csv")


@app.route('/api/export/json', methods=['GET'])
def export_json():
    body = json.dumps({"config": export_config(), "rounds": export_rows()}, indent=2)
    return download(body, "application/json", "experiment_results.json")


if __name__ == '__main__':
    print("Coordination Server is running...")
    print("Register at: http://127.0.0.1:5000/register")
    print("View clients at: http://127.0.0.1:5000/clients")
    app.run(debug=True)
    app.run(host='0.0.0.0', port=5000)
