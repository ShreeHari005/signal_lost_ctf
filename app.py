from flask import Flask, request, jsonify, send_from_directory

app = Flask(__name__, static_folder="public")

# CHANGE THIS to your actual flag
CORRECT_FLAG = "CYS{h3l10s_f1n4l_tr4nsm1ss10n_a7c2}"


@app.route("/")
def index():
    return send_from_directory("public", "index.html")


@app.route("/<path:path>")
def static_files(path):
    return send_from_directory("public", path)


@app.route("/submit", methods=["POST"])
def submit_flag():
    data = request.get_json()

    if not data or "flag" not in data:
        return jsonify({
            "correct": False,
            "message": "No flag submitted."
        }), 400

    submitted_flag = data["flag"].strip()

    if submitted_flag == CORRECT_FLAG:
        return jsonify({
            "correct": True,
            "message": "FLAG ACCEPTED"
        })

    return jsonify({
        "correct": False,
        "message": "Better Luck Next Time"
    })


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=8000, debug=False)