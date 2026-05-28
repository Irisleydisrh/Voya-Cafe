import { useState, useEffect } from "react";

export default function PasswordStrength({ password = "" }) {
  const [strength, setStrength] = useState(0);
  const [feedback, setFeedback] = useState("");

  useEffect(() => {
    if (!password) {
      setStrength(0);
      setFeedback("");
      return;
    }

    let score = 0;
    const checks = [];

    // Length check
    if (password.length >= 8) {
      score += 1;
    } else {
      checks.push("Mínimo 8 caracteres");
    }

    // Uppercase check
    if (/[A-Z]/.test(password)) {
      score += 1;
    } else {
      checks.push("Mayúscula");
    }

    // Lowercase check
    if (/[a-z]/.test(password)) {
      score += 1;
    } else {
      checks.push("Minúscula");
    }

    // Number check
    if (/[0-9]/.test(password)) {
      score += 1;
    } else {
      checks.push("Número");
    }

    // Special character check
    if (/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
      score += 1;
    } else {
      checks.push("Símbolo especial");
    }

    setStrength(score);

    const labels = ["Muy débil", "Débil", "Regular", "Buena", "Muy fuerte"];
    const colors = ["bg-red-500", "bg-orange-500", "bg-yellow-500", "bg-green-400", "bg-green-500"];
    
    setFeedback({
      label: labels[score - 1] || "Muy débil",
      color: colors[score - 1] || "bg-red-500",
      checks: checks
    });
  }, [password]);

  if (!password) return null;

  return (
    <div className="space-y-2">
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((level) => (
          <div
            key={level}
            className={`h-1.5 flex-1 rounded-full transition-colors ${
              level <= strength ? feedback.color : "bg-beige-200"
            }`}
          />
        ))}
      </div>
      <div className="flex items-center justify-between">
        <span className={`text-xs font-medium ${
          strength >= 4 ? "text-green-600" : 
          strength >= 3 ? "text-yellow-600" : 
          "text-red-500"
        }`}>
          {feedback.label}
        </span>
      </div>
      {feedback.checks?.length > 0 && strength < 4 && (
        <p className="text-xs text-brown-400">
          Faltan: {feedback.checks.join(", ")}
        </p>
      )}
    </div>
  );
}