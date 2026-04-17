import { useState, useContext } from "react";
import { AuthContext } from "../context/AuthContext";
import { useNavigate, Link } from "react-router-dom";
import Lottie from "lottie-react";
import registerAnimation from "../assets/register-animation.json"; // add file

const Register = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const { register } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!name || !email || !password) {
      alert("All fields are required");
      return;
    }

    try {
      await register(name, email, password);
      navigate("/");
    } catch (error) {
      alert(error.response?.data?.message || "Registration failed");
    }
  };

  return (
    <div className="login-container">
      {/* LEFT SIDE */}
      <div className="login-left">
        <div style={{ maxWidth: "400px" }}>
          <h1 className="mb-3">Join DevCollab 🚀</h1>
          <p style={{ color: "rgba(255,255,255,0.8)" }}>
            Start collaborating with your team and manage projects efficiently.
          </p>

          <Lottie
            animationData={registerAnimation}
            loop
            style={{ height: 300, marginTop: 20 }}
          />
        </div>
      </div>

      {/* RIGHT SIDE */}
      <div className="login-right">
        <form onSubmit={handleSubmit} className="login-card">
          <h3 className="mb-3">Create Account</h3>

          <input
            className="form-control mb-3"
            type="text"
            placeholder="Full Name"
            onChange={(e) => setName(e.target.value)}
            required
          />

          <input
            className="form-control mb-3"
            type="email"
            placeholder="Email"
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <input
            className="form-control mb-3"
            type="password"
            placeholder="Password"
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <button className="btn btn-accent w-100 mb-3">Register</button>

          <p className="text-center" style={{ fontSize: 14 }}>
            Already have an account?{" "}
            <Link to="/" style={{ color: "var(--accent)" }}>
              Login
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
};

export default Register;
