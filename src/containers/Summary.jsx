import React, {useState} from "react";
import {collectionGroup, getDocs, query, where} from "firebase/firestore";
import {db} from "../config/firebase";
import {
    Box,
    Button,
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableRow,
    Typography
} from "@mui/material";
import NavBar from "../components/NavBar";
import {useLocation, useNavigate} from "react-router-dom";
import {DatePicker, LocalizationProvider} from "@mui/x-date-pickers";
import {AdapterDayjs} from "@mui/x-date-pickers/AdapterDayjs";
import dayjs from "dayjs";

export default function Summary() {
    let date = new Date();
    const [tanggalAwal, setTanggalAwal] = useState(dayjs(date));
    const [tanggalAkhir, setTanggalAkhir] = useState(dayjs(date));
    const [das, setDas] = useState([]);
    const [jumlah, setJumlah] = useState()

    const location = useLocation();
    const navigate = useNavigate();

    // Ambil state akun dari navigate
    const akun = location.state?.akun || JSON.parse(localStorage.getItem("akun"));

    // Jika tidak ada akun (akses langsung tanpa login), redirect ke login
    React.useEffect(() => {
        if (!akun) {
            navigate("/login");
        }
    }, [akun, navigate]);

    const handleLogout = () => {
        // Hapus data akun dari state/localStorage kalau ada
        localStorage.removeItem("akun");
        navigate("/");
    };

    if (!akun) {
        navigate("/"); // redirect kalau tidak ada akun
        return null;
    }

    const getAllAcara = async (e) => {
        e.preventDefault();

        try {
            const q = query(
                collectionGroup(db, "listAcara"),
                where("tanggal", ">=", tanggalAwal.format("DD-MM-YYYY")),
                where("tanggal", "<=", tanggalAkhir.format("DD-MM-YYYY")),
                where("programa", "==", akun.tipeAkun)
            )

            const snap = await getDocs(q);
            const result = await snap.docs.map(doc => ({
                ...doc.data(),
                id: doc.id,
            }));

            if (result.length === 0) {
                // setOpenEmptyDialog(true); // 🔥 tampilkan dialog kosong
            }

            setDas(result)
            setJumlah(result.length)
            console.log(result)
        } catch (error) {
            console.log(error);
        }
    }

    return (
        <>
            <NavBar akun={akun} onLogout={handleLogout} />

            <Box
                sx={{
                    p: 2,
                    border: "1px solid grey",
                    borderRadius: 1,
                    bgcolor: '#FEFEFE',
                }}>
                <Typography variant="h5">Pencarian DAS</Typography>

                <form
                    style={{margin: "0.5em 0em", display: 'flex', gap: 16}}>
                    <LocalizationProvider dateAdapter={AdapterDayjs}>
                        <DatePicker
                            value={tanggalAwal}
                            onChange={(newValue) => setTanggalAwal(newValue)}
                            label="Tanggal"
                        />
                    </LocalizationProvider>
                    <LocalizationProvider dateAdapter={AdapterDayjs}>
                        <DatePicker
                            value={tanggalAkhir}
                            onChange={(newValue) => setTanggalAkhir(newValue)}
                            label="Tanggal"
                        />
                    </LocalizationProvider>
                    <Button type="submit" variant="contained" size="large" onClick={getAllAcara}>Cari</Button>
                </form>
                <Table>
                    <TableHead>
                        <TableRow>
                            <TableCell>Judul</TableCell>
                            <TableCell>Tanggal</TableCell>
                            <TableCell>Tipe Akun</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>

                        {
                            das?.map((das) => (
                                <TableRow key={das.namaAcara}>
                                    <TableCell sx={{
                                        whiteSpace: "nowrap",
                                        overflow: "hidden",
                                        textOverflow: "ellipsis"
                                    }}>{das.pukul}</TableCell>
                                    <TableCell
                                        sx={{whiteSpace: "pre-wrap", wordBreak: "break-word"}}>{das.createdAt}</TableCell>
                                    <TableCell
                                        sx={{whiteSpace: "pre-wrap", wordBreak: "break-word"}}>{das.createdByName}</TableCell>
                                    {/*<TableCell*/}
                                    {/*    sx={{whiteSpace: "pre-wrap", wordBreak: "break-word"}}>{das.keterangan}</TableCell>*/}
                                    {/*<TableCell>*/}
                                    {/*    <Box sx={{display: "flex", gap: 1}}>*/}
                                    {/*        <Button variant="contained" onClick={() => handleClickOpen(das)}>Edit</Button>*/}
                                    {/*        <Button variant="outlined" color="error"*/}
                                    {/*                onClick={() => handleDelete(das)}>Hapus</Button>*/}
                                    {/*    </Box>*/}
                                    {/*</TableCell>*/}
                                </TableRow>
                            ))
                        }
                    </TableBody>
                </Table>

                <p>Jumlah hasil: {jumlah}</p>
            </Box>
        </>
    )
}