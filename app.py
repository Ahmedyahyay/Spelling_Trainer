"""
app.py
Description: Flask backend for Spelling Trainer web app. Serves frontend and provides API for spelling comparison.
Created: 2025-09-19
"""

from flask import Flask, render_template, request, jsonify
from flask_cors import CORS

app = Flask(__name__)
CORS(app)

@app.route('/')
def index():
    """Serve the main page."""
    return render_template('index.html')

@app.route('/api/compare', methods=['POST'])
def compare():
    """
    Compare user typed text to target text and return accuracy, errors, and highlighted HTML.
    Request JSON: { "target": str, "typed": str }
    Response JSON: { "accuracy": float, "errors": [ { "index": int, "expected": str, "actual": str } ], "highlight": str }
    """
    data = request.get_json()
    target = data.get('target', '')
    typed = data.get('typed', '')
    errors = []
    correct = 0
    highlight = ''
    # Compare each character
    for i, char in enumerate(target):
        actual = typed[i] if i < len(typed) else ''
        if actual == char:
            correct += 1
            highlight += char
        else:
            errors.append({
                'index': i,
                'expected': char,
                'actual': actual
            })
            highlight += f'<span class="wrong">{actual if actual else "_"}</span>'
    # Extra typed chars
    if len(typed) > len(target):
        for i in range(len(target), len(typed)):
            errors.append({
                'index': i,
                'expected': '',
                'actual': typed[i]
            })
            highlight += f'<span class="wrong">{typed[i]}</span>'
    accuracy = (correct / max(len(target), 1)) * 100
    return jsonify({
        'accuracy': round(accuracy, 2),
        'errors': errors,
        'highlight': highlight
    })

if __name__ == '__main__':
    # Run the Flask app
    app.run(debug=True)
