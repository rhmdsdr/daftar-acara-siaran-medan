import React, {useState} from "react";
import {
    AppBar,
    Box,
    Toolbar,
    Typography,
    Button,
    Menu,
    MenuItem,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    TextField
} from '@mui/material';
// import logo from '../assets/logo.svg';
// import logo from "/assets/logo.svg"
import {useNavigate} from 'react-router-dom';
import {doc, updateDoc} from "firebase/firestore";
import {db} from "../config/firebase";

function NavBar({akun, onLogout}) {
    let navigate = useNavigate();
    // const location = useLocation();
    // const akun = location.state?.akun;

    const [anchorEl, setAnchorEl] = useState(null);
    const [openDialog, setOpenDialog] = useState(false);
    const [oldPassword, setOldPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');

    const handleMenuOpen = (event) => {
        setAnchorEl(event.currentTarget);
    };

    const handleMenuClose = () => {
        setAnchorEl(null);
    };

    // const handleNavigate = () => {
    //     navigate('/laporan');
    // };

    const handleOpenDialog = () => {
        setOpenDialog(true);
        handleMenuClose();
    };

    const handleCloseDialog = () => {
        setOpenDialog(false);
        setOldPassword('');
        setNewPassword('');
        setConfirmPassword('');
    };

    const handleChangePassword = async () => {
        // if (!akun?.id) {
        //     console.error("ID akun tidak ditemukan:", akun);
        //     alert("Tidak bisa update password karena ID akun tidak ada.");
        //     return;
        // }

        // Validasi dan proses ganti kata sandi
        if (newPassword !== confirmPassword) {
            alert('Konfirmasi kata sandi tidak cocok!');
            return;
        }
        // console.log('Ganti kata sandi:', { oldPassword, newPassword });

        try {
            // console.log("akun di NavBar:", akun);
            // console.log("akun.id:", akun?.id);
            await updateDoc(doc(db, "akun", akun.id), {password: newPassword});
            // console.log(`Password akun ${akun.username} berhasil direset ✅`);
            alert(`Password akun ${akun.username} berhasil ganti ✅`);
        } catch (error) {
            console.error("Error reset password:", error);
        }

        handleCloseDialog();
    };

    const handleLoginClick = () => {
        navigate("/login"); // ke halaman login
    };

    const handleLogoutClick = () => {
        if (onLogout) onLogout(); // panggil fungsi logout dari parent
        navigate("/"); // kembali ke login
    };

    return (
        <>
            <Box sx={{flexGrow: 1}}>
                <AppBar position="static">
                    <Toolbar>
                        <img src={"/assets/logo.svg"} alt="Logo RRI" style={{marginRight: '1rem', height: '40px'}}/>
                        <Typography variant="h6" component="div" sx={{flexGrow: 1}}></Typography>

                        {akun === "" ? (
                            <>
                                <Button color="inherit" onClick={handleLoginClick}>Masuk</Button>
                            </>

                        ) : akun.tipeAkun === "Admin" ? (
                            <Button color="inherit" onClick={handleLoginClick}>Keluar</Button>
                        ) : (
                            <>
                                <Typography
                                    variant="body1"
                                    sx={{marginRight: 2, cursor: 'pointer'}}
                                    onClick={handleMenuOpen}
                                >
                                    {akun.namaAkun}
                                </Typography>
                                <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={handleMenuClose}>
                                    {/*<MenuItem onClick={handleNavigate}>Susun Laporan</MenuItem>*/}
                                    <MenuItem onClick={handleOpenDialog}>Ganti Kata Sandi</MenuItem>
                                    <MenuItem onClick={handleLogoutClick}>Keluar</MenuItem>
                                </Menu>
                            </>
                        )
                        }
                    </Toolbar>
                </AppBar>
            </Box>

            <Dialog open={openDialog} onClose={handleCloseDialog}>
                <DialogTitle>Ganti Kata Sandi</DialogTitle>
                <DialogContent>
                    <TextField
                        label="Kata Sandi Lama"
                        type="password"
                        fullWidth
                        margin="dense"
                        value={oldPassword}
                        onChange={(e) => setOldPassword(e.target.value)}
                    />
                    <TextField
                        label="Kata Sandi Baru"
                        type="password"
                        fullWidth
                        margin="dense"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                    />
                    <TextField
                        label="Konfirmasi Kata Sandi Baru"
                        type="password"
                        fullWidth
                        margin="dense"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                    />
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleCloseDialog}>Batal</Button>
                    <Button onClick={handleChangePassword} color="primary">Simpan</Button>
                </DialogActions>
            </Dialog>
        </>

    )
}

export default NavBar;