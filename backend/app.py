from flask import Flask
from admin_routes import admin_bp
# Shalom will add: from student_routes import student_bp

app = Flask(__name__)
app.register_blueprint(admin_bp, url_prefix="/api/admin")
# Shalom will add: app.register_blueprint(student_bp, url_prefix="/api/student")

if __name__ == "__main__":
    app.run(port=5000, debug=True)