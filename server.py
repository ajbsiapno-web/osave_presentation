import os
import sys
import http.server
import socketserver
import json
import webbrowser
import socket

def get_local_ip():
    try:
        s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        s.connect(("8.8.8.8", 80))
        ip = s.getsockname()[0]
        s.close()
        return ip
    except Exception:
        return "127.0.0.1"

PORT = 8000
_last_compile_time = 0

def check_and_compile():
    global _last_compile_time
    template = 'index_template.html'
    max_time = os.path.getmtime(template) if os.path.exists(template) else 0
    
    slides_dir = 'slides'
    if os.path.exists(slides_dir):
        for root, dirs, filenames in os.walk(slides_dir):
            for filename in filenames:
                fpath = os.path.join(root, filename)
                max_time = max(max_time, os.path.getmtime(fpath))
                
    if max_time > _last_compile_time:
        try:
            import build
            build.build_presentation()
            _last_compile_time = max_time
            print("Auto-compiled slides inside server watcher.")
        except Exception as e:
            print(f"Error auto-compiling slides: {e}")

def get_last_modified():
    files = ['index.html', 'style.css', 'app.js']
    max_time = 0
    for f in files:
        if os.path.exists(f):
            max_time = max(max_time, os.path.getmtime(f))
    return max_time

class LiveReloadHandler(http.server.SimpleHTTPRequestHandler):
    def do_GET(self):
        if self.path == '/watch':
            check_and_compile()
            self.send_response(200)
            self.send_header('Content-type', 'application/json')
            self.send_header('Cache-Control', 'no-store, no-cache, must-revalidate')
            self.end_headers()
            data = {'timestamp': get_last_modified()}
            self.wfile.write(json.dumps(data).encode('utf-8'))
        else:
            super().do_GET()

def run():
    # Force cwd to script folder
    script_dir = os.path.dirname(os.path.abspath(__file__))
    os.chdir(script_dir)
    
    # Initialize compile state
    check_and_compile()
    
    socketserver.ThreadingTCPServer.allow_reuse_address = True
    with socketserver.ThreadingTCPServer(("0.0.0.0", PORT), LiveReloadHandler) as httpd:
        local_ip = get_local_ip()
        print(f"=======================================================")
        print(f"  Live Reload Server active at:")
        print(f"    Local:  http://localhost:{PORT}")
        print(f"    Remote: http://{local_ip}:{PORT}")
        print(f"")
        print(f"  * Note: Use the 'Remote' link above to access the presentation")
        print(f"    from another PC on the same network. Ensure port {PORT}")
        print(f"    is allowed through your firewall if the connection fails.")
        print(f"  Watching for file updates in slides/*, index_template.html, style.css, app.js")
        print(f"  Press Ctrl+C to shut down the server.")
        print(f"=======================================================")
        
        # Open in default web browser
        webbrowser.open(f"http://localhost:{PORT}/index.html")
        
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print("\nShutting down server.")
            sys.exit(0)

if __name__ == '__main__':
    run()
