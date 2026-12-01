from flask import Flask
from flask_cors import CORS
from admin_routes import admin_bp
from student_routes import student_bp

app = Flask(__name__)
CORS(app)

app.register_blueprint(admin_bp, url_prefix="/api/admin")
app.register_blueprint(student_bp, url_prefix="/api/student")

if __name__ == "__main__":
    app.run(port=5000, debug=True)