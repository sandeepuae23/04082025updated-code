#!/usr/bin/env python3
"""
Oracle to Elasticsearch Migration Tool Launcher
Starts both Python backend and React frontend
"""

import subprocess
import time
import os
import sys
import signal
from pathlib import Path

def run_backend():
    """Start the Python FastAPI backend"""
    print("🔧 Starting Python FastAPI backend...")
    
    # Change to backend directory
    backend_dir = Path(__file__).parent / "backend"
    os.chdir(backend_dir)
    
    # Seed the database first
    print("📊 Seeding database with sample data...")
    try:
        subprocess.run([sys.executable, "seed_data.py"], check=True)
        print("✅ Database seeded successfully")
    except subprocess.CalledProcessError as e:
        print(f"⚠️  Database seeding failed: {e}")
    
    # Start the FastAPI server
    try:
        return subprocess.Popen([
            sys.executable, "main.py"
        ], stdout=subprocess.PIPE, stderr=subprocess.STDOUT)
    except Exception as e:
        print(f"❌ Failed to start backend: {e}")
        return None

def run_frontend():
    """Start the React frontend with Vite"""
    print("⚛️  Starting React frontend...")
    
    # Change to frontend directory
    frontend_dir = Path(__file__).parent / "frontend"
    os.chdir(frontend_dir)
    
    # Install dependencies if node_modules doesn't exist
    if not (frontend_dir / "node_modules").exists():
        print("📦 Installing frontend dependencies...")
        try:
            subprocess.run(["npm", "install"], check=True)
            print("✅ Frontend dependencies installed")
        except subprocess.CalledProcessError as e:
            print(f"❌ Failed to install dependencies: {e}")
            return None
    
    # Start Vite development server
    try:
        return subprocess.Popen([
            "npm", "run", "dev"
        ], stdout=subprocess.PIPE, stderr=subprocess.STDOUT)
    except Exception as e:
        print(f"❌ Failed to start frontend: {e}")
        return None

def main():
    """Main application launcher"""
    print("🚀 Oracle to Elasticsearch Migration Tool")
    print("=" * 50)
    
    # Start backend
    backend_process = run_backend()
    if not backend_process:
        print("❌ Failed to start backend process")
        return 1
    
    # Wait a moment for backend to start
    time.sleep(3)
    
    # Start frontend
    frontend_process = run_frontend()
    if not frontend_process:
        print("❌ Failed to start frontend process")
        backend_process.terminate()
        return 1
    
    print("\n🎉 Application started successfully!")
    print("📍 Backend API: http://localhost:8000")
    print("🌐 Frontend UI: http://localhost:3000")
    print("📖 API Docs: http://localhost:8000/docs")
    print("\n✨ Open http://localhost:3000 in your browser")
    print("Press Ctrl+C to stop all services\n")
    
    # Handle graceful shutdown
    def signal_handler(sig, frame):
        print("\n🛑 Shutting down services...")
        backend_process.terminate()
        frontend_process.terminate()
        
        # Wait for processes to terminate
        backend_process.wait()
        frontend_process.wait()
        
        print("✅ All services stopped")
        sys.exit(0)
    
    signal.signal(signal.SIGINT, signal_handler)
    
    # Keep the script running
    try:
        while True:
            time.sleep(1)
            
            # Check if processes are still running
            if backend_process.poll() is not None:
                print("❌ Backend process died")
                break
            if frontend_process.poll() is not None:
                print("❌ Frontend process died")
                break
                
    except KeyboardInterrupt:
        signal_handler(None, None)
    
    return 0

if __name__ == "__main__":
    sys.exit(main())