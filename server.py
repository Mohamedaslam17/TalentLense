import http.server
import socketserver
import os
import sys

PORT = 3000
DIRECTORY = "frontend"

class SPAHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=DIRECTORY, **kwargs)

    def do_GET(self):
        # Translate the path requested
        path = self.translate_path(self.path)
        
        # If the file doesn't exist, and it doesn't look like an API call or file extension, serve index.html
        if not os.path.exists(path) and not os.path.isfile(path):
            self.path = '/index.html'
            
        return super().do_GET()

if __name__ == "__main__":
    if len(sys.argv) > 1:
        PORT = int(sys.argv[1])
        
    # Allow address reuse so we don't get bind errors when restarting
    socketserver.TCPServer.allow_reuse_address = True
    
    with socketserver.TCPServer(("", PORT), SPAHandler) as httpd:
        print(f"Serving SPA at http://localhost:{PORT} (directory: {DIRECTORY})")
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print("\nShutting down server.")
