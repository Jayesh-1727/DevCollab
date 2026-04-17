import { useState, useContext } from "react";
import { AuthContext } from "../context/AuthContext";
import { useNavigate, Link } from "react-router-dom";
import Lottie from "lottie-react";
import loginAnimation from "../assets/login-animation.json"; // add file

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      await login(email, password);
      navigate("/dashboard");
    } catch (error) {
      alert(error.response?.data?.message || "Login failed");
    }
  };

  return (
    <div className="login-container">
      {/* LEFT SIDE */}
      <div className="login-left">
        <div style={{ maxWidth: "400px" }}>
          <h1 className="mb-3">Welcome Back 👋</h1>
          <p style={{ color: "var(--text-main)" }}>
            Collaborate, manage projects, and build amazing things with
            DevCollab.
          </p>

          <Lottie
            animationData={loginAnimation}
            loop
            style={{ height: 300, marginTop: 20 }}
          />
        </div>
      </div>

      {/* RIGHT SIDE */}
      <div className="login-right">
        <form onSubmit={handleSubmit} className="login-card">
          <h3 className="mb-3">Login</h3>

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

          <button className="btn btn-accent w-100 mb-3">Sign In</button>

          <p className="text-center" style={{ fontSize: 14 }}>
            Don’t have an account?{" "}
            <Link to="/register" style={{ color: "var(--accent)" }}>
              Register
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
};

export default Login;
