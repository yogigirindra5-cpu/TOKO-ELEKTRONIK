import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Login.css";

export default function Login() {
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (isLogin) {
        // Login logic
        const response = await fetch('http://localhost:3000/login', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ username, password }),
        });
        const data = await response.json();
        if (data.ok) {
          localStorage.setItem("user", JSON.stringify(data.user));
          navigate("/dashboard");
        } else {
          alert(data.error || "Login gagal!");
        }
      } else {
        // Register logic
        const response = await fetch('http://localhost:3000/register', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ username, password, fullName }),
        });
        const data = await response.json();
        if (data.ok) {
          localStorage.setItem("user", JSON.stringify(data.user));
          alert("Registrasi berhasil! Selamat datang!");
          navigate("/dashboard");
        } else {
          alert(data.error || "Registrasi gagal!");
        }
      }
    } catch (error) {
      alert(`Terjadi kesalahan saat ${isLogin ? 'login' : 'registrasi'}`);
    } finally {
      setLoading(false);
    }
  };

  const toggleMode = () => {
    setIsLogin(!isLogin);
    setUsername("");
    setPassword("");
    setFullName("");
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="brand">
          <div style={{display:'flex',alignItems:'center',gap:12}}>
            <div style={{width:48,height:48,borderRadius:10,background:'rgba(255,255,255,0.12)',display:'flex',alignItems:'center',justifyContent:'center',fontWeight:700}}>TE</div>
            <div>
              <h1 style={{margin:0}}>Toko Elektronik</h1>
              <p style={{margin:0,fontSize:13}}>Solusi gadget & aksesori</p>
            </div>
          </div>
          <div className="promo">Temukan gadget terbaik dengan harga bersaing.</div>
        </div>

        <form className="login-form" onSubmit={handleSubmit} aria-label="Login form">
          <div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}>
            <div>
              <h2 style={{margin:0}}>{isLogin ? 'Masuk' : 'Daftar Akun Baru'}</h2>
              <p className="sub" style={{marginTop:6}}>
                {isLogin
                  ? 'Masukkan kredensial Anda untuk melanjutkan'
                  : 'Buat akun baru untuk mulai berbelanja'
                }
              </p>
            </div>
            <div style={{fontSize:12,color:'var(--muted)'}}>Secure · Fast · Trusted</div>
          </div>

          <div className="fields">
            {!isLogin && (
              <input
                type="text"
                placeholder="Nama Lengkap"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required={!isLogin}
              />
            )}
            <input
              type="text"
              placeholder="Username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
            />
            {!isLogin && (
              <div className="password-hint">
                Password minimal 6 karakter
              </div>
            )}
          </div>

          <div className="login-extra">
            {isLogin && <label style={{display:'flex',gap:8,alignItems:'center'}}><input type="checkbox"/> Ingat saya</label>}
            {isLogin && <a href="#">Lupa password?</a>}
          </div>

          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? (isLogin ? "Logging in..." : "Mendaftarkan...") : (isLogin ? "Masuk" : "Daftar")}
          </button>

          <div style={{display:'flex',gap:12}}>
            <button type="button" className="btn-demo" onClick={()=>{setUsername('demo');setPassword('demo123')}}>Coba Demo</button>
            <button type="button" className="btn-toggle" onClick={toggleMode}>
              {isLogin ? 'Belum punya akun? Daftar' : 'Sudah punya akun? Masuk'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
