import React, {useState, useEffect} from "react";
import {
    Box, TextField, Button, Typography,
    Table, TableHead, TableRow, TableCell, TableBody,
    Dialog, DialogTitle, DialogContent, DialogActions, Autocomplete
} from "@mui/material";
import {
    collection, addDoc, getDocs, deleteDoc, doc, updateDoc
} from "firebase/firestore";
import {db} from "../config/firebase";

import {useLocation, useNavigate} from "react-router-dom";
import NavBar from "../components/NavBar";

export default function AdminPage() {
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [namaAkun, setNamaAkun] = useState("");
    const [tipeAkun, setTipeAkun] = useState("");
    const [akunList, setAkunList] = useState([]);
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");

    const location = useLocation();
    const navigate = useNavigate();
    const akun = location.state?.akun || JSON.parse(localStorage.getItem("akun"));


    // State untuk dialog hapus
    const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
    const [selectedAkun, setSelectedAkun] = useState(null);

    // Ambil data akun saat pertama kali render
    useEffect(() => {
        fetchAkun();
    }, []);

    const fetchAkun = async () => {
        const snapshot = await getDocs(collection(db, "akun"));
        const data = snapshot.docs.map(docSnap => ({
            id: docSnap.id,
            ...docSnap.data()
        }));
        setAkunList(data);
    };

    const handleSave = async () => {
        if (!username || !password || !tipeAkun) {
            setMessage("Semua field wajib diisi");
            return;
        }

        setLoading(true);
        setMessage("");

        try {
            await addDoc(collection(db, "akun"), {
                username,
                password,
                namaAkun,
                tipeAkun,
            });
            setMessage("Akun berhasil ditambahkan ✅");
            setUsername("");
            setPassword("");
            setNamaAkun("");
            setTipeAkun("");
            fetchAkun();
        } catch (error) {
            console.error("Error menambahkan akun:", error);
            setMessage("Gagal menambahkan akun ❌");
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async () => {
        if (!selectedAkun) return;
        try {
            await deleteDoc(doc(db, "akun", selectedAkun.id));
            setMessage(`Akun ${selectedAkun.username} berhasil dihapus ✅`);
            setOpenDeleteDialog(false);
            fetchAkun();
        } catch (error) {
            console.error("Error menghapus akun:", error);
            setMessage("Gagal menghapus akun ❌");
        }
    };

    const handleResetPassword = async (akun) => {
        try {
            await updateDoc(doc(db, "akun", akun.id), {password: "123456"});
            setMessage(`Password akun ${akun.username} berhasil direset ✅`);
        } catch (error) {
            console.error("Error reset password:", error);
            setMessage("Gagal reset password ❌");
        }
    };

    const handleLogout = () => {
        // Hapus data akun dari state/localStorage kalau ada
        localStorage.removeItem("akun");
        navigate("/");
    };

    if (!akun) {
        navigate("/"); // redirect kalau tidak ada akun
        return null;
    }

    if (akun.tipeAkun !== "Admin") {
        navigate("/dashboard");
        return;
    }

    return (
        <>
            <NavBar akun={akun} onLogout={handleLogout}/>
            <Box sx={{maxWidth: 800, mx: "auto", mt: 2, p: 3, bgcolor: "#fff", borderRadius: 2}}>
                <Typography variant="h6" mb={2}>Tambah Akun</Typography>

                <TextField
                    label="Username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    fullWidth
                    margin="normal"
                />
                <TextField
                    label="Nama Akun"
                    value={namaAkun}
                    onChange={(e) => setNamaAkun(e.target.value)}
                    fullWidth
                    margin="normal"
                />
                <TextField
                    label="Password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    fullWidth
                    margin="normal"
                />
                <Autocomplete
                    options={["Perencana", "PRO 1", "PRO 2", "PRO 4"]}
                    value={tipeAkun}
                    onChange={(e, newValue) => setTipeAkun(newValue)}
                    renderInput={(params) => (
                        <TextField {...params} label="Tipe Akun" margin="normal" fullWidth/>
                    )}/>
                <Button
                    variant="contained"
                    color="primary"
                    onClick={handleSave}
                    disabled={loading}
                    sx={{mt: 2}}
                >
                    {loading ? "Menyimpan..." : "Simpan"}
                </Button>

                {message && (
                    <Typography variant="body2" sx={{mt: 2, color: message.includes("berhasil") ? "green" : "red"}}>
                        {message}
                    </Typography>
                )}

                {/* Tabel daftar akun */}
                <Typography variant="h6" mt={4} mb={2}>Daftar Akun</Typography>
                <Table>
                    <TableHead>
                        <TableRow>
                            <TableCell>Username</TableCell>
                            <TableCell>Nama</TableCell>
                            <TableCell>Departemen</TableCell>
                            <TableCell>Aksi</TableCell>
                        </TableRow>
                    </TableHead>

                    <TableBody>
                        {akunList.map((akun) => (
                            <TableRow key={akun.id}>
                                <TableCell>{akun.username}</TableCell>
                                <TableCell>{akun.namaAkun}</TableCell>
                                <TableCell>{akun.tipeAkun}</TableCell>
                                <TableCell>
                                    <Button
                                        variant="outlined"
                                        color="error"
                                        size="small"
                                        sx={{mr: 1}}
                                        onClick={() => {
                                            setSelectedAkun(akun);
                                            setOpenDeleteDialog(true);
                                        }}
                                    >
                                        Hapus
                                    </Button>
                                    <Button
                                        variant="outlined"
                                        color="warning"
                                        size="small"
                                        onClick={() => handleResetPassword(akun)}
                                    >
                                        Reset Password
                                    </Button>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>

                {/* Dialog konfirmasi hapus */}
                <Dialog open={openDeleteDialog} onClose={() => setOpenDeleteDialog(false)}>
                    <DialogTitle>Konfirmasi Hapus</DialogTitle>
                    <DialogContent>
                        Apakah Anda yakin untuk menghapus akun <b>{selectedAkun?.username}</b>?
                    </DialogContent>
                    <DialogActions>
                        <Button onClick={() => setOpenDeleteDialog(false)}>Batal</Button>
                        <Button color="error" onClick={handleDelete}>Hapus</Button>
                    </DialogActions>
                </Dialog>
            </Box>
        </>
    );
}