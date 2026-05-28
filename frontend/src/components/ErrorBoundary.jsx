import { Component } from "react";
import { Link } from "react-router-dom";

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error("ErrorBoundary caught:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-beige-50 px-4">
          <div className="text-center max-w-md">
            <h1 className="text-4xl font-serif text-amber-800 mb-4">Ups!</h1>
            <p className="text-amber-700 mb-6">Algo salió mal.</p>
            <Link to="/" className="px-6 py-3 bg-amber-700 text-white rounded-lg">
              Ir al Inicio
            </Link>
            {this.state.error && (
              <pre className="mt-8 text-left text-xs bg-gray-100 p-4 rounded overflow-auto">
                {this.state.error.toString()}
              </pre>
            )}
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
