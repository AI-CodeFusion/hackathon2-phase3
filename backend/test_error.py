import sys
import traceback
from contextlib import redirect_stdout, redirect_stderr
from io import StringIO

# Capture stdout and stderr
stdout_capture = StringIO()
stderr_capture = StringIO()

try:
    with redirect_stdout(stdout_capture), redirect_stderr(stderr_capture):
        from src.main import app
        import uvicorn
    
    print("App imported successfully")
    print("Stdout:", stdout_capture.getvalue())
    print("Stderr:", stderr_capture.getvalue())
    
    # Try to run the server for a short period
    import threading
    import time
    
    def run_server():
        try:
            uvicorn.run(app, host="0.0.0.0", port=8000, log_level="debug")
        except Exception as e:
            print(f"Server error: {e}")
            traceback.print_exc()
    
    # Start server in a thread
    server_thread = threading.Thread(target=run_server, daemon=True)
    server_thread.start()
    
    # Wait a bit and then try a request
    time.sleep(2)
    
    # Stop the server
    import os
    import signal
    os.kill(os.getpid(), signal.SIGTERM)
    
except Exception as e:
    print(f"Error: {e}")
    traceback.print_exc()
    print("Stdout:", stdout_capture.getvalue())
    print("Stderr:", stderr_capture.getvalue())