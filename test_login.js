async function testLogin() {
  try {
    const res = await fetch('http://localhost:3000/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: 'admin', password: 'password' })
    });
    const data = await res.json();
    console.log('Login result:', data);
  } catch (err) {
    console.error('Error:', err);
  }
}

testLogin();