import React, {useState} from "react";
import {Box, Button, Card, Container, TextField, Typography} from "@mui/material";
import {useNavigate} from "react-router-dom";
import {collection, getDocs} from "firebase/firestore";
import {db} from "../config/firebase";
import Footer from "../components/Footer";
// import logo_blue from "../../public/logo_blue.svg";

function LoginPage() {
    let navigate = useNavigate();
    let userAdmin = "admin";
    let passAdmin = "byrahmad";

    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [errorMsg, setErrorMsg] = useState("");

    const handleSubmit = async () => {
        if (!username || !password) {
            setErrorMsg("Username dan password wajib diisi");
            return;
        }

        // Cek admin
        if (username === userAdmin && password === passAdmin) {
            const adminAkun = {
                username: userAdmin,
                tipeAkun: "Admin",
                namaAkun: "Administrator"
            };
            localStorage.setItem("akun", JSON.stringify(adminAkun));
            navigate("/admin", {state: {akun: adminAkun}});
            return;
        }

        // Cek akun dari Firestore
        try {
            const snapshot = await getDocs(collection(db, "akun"));
            const akunList = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            }));

            const found = akunList.find(
                (akun) => akun.username === username && akun.password === password
            );

            if (found) {
                // Navigasi berdasarkan kriteria
                localStorage.setItem("akun", JSON.stringify(found)); // optional: simpan session
                navigate("/dashboard", {state: {akun: found}});
            } else {
                setErrorMsg("Username atau password salah");
            }
        } catch (error) {
            console.error("Login error:", error);
            setErrorMsg("Terjadi kesalahan saat login");
        }
    };

    return (
        <Container
            maxWidth={false}
            sx={{
                minHeight: "100vh",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                bgcolor: "#1976d2"
            }}
        >
            <Card
                sx={{
                    width: 320,
                    p: 3,
                    display: "flex",
                    flexDirection: "column",
                    gap: 2,
                    borderRadius: 2,
                    boxShadow: 4
                }}
            >
                {/* Logo & Judul */}
                    <Box sx={{ textAlign: "center", mb: 1 }}>
                        <img
                            src={"/assets/logo_blue.svg"}
                            alt="Logo RRI"
                            style={{ maxWidth: 300, height: "auto" }}
                        />
                        <Typography variant="h5">
                            Sistem Daftar Agenda Siaran
                        </Typography>
                    </Box>

                {/* Input Email */}
                <TextField
                    label="Username"
                    // placeholder="test@email.com"
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    fullWidth
                />

                {/* Input Password */}
                <TextField
                    label="Kata Sandi"
                    placeholder="********"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    fullWidth
                />

                {/* Tombol Login */}
                <Button
                    variant="contained"
                    size="large"
                    onClick={handleSubmit}
                    sx={{ mt: 1 }}
                >
                    Masuk
                </Button>

                {/* Pesan Error */}
                {errorMsg && (
                    <Typography variant="body2" color="error" align="center">
                        {errorMsg}
                    </Typography>
                )}
            </Card>
            <Footer />
        </Container>
    );
}

export default LoginPage;