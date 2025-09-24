import React, {useEffect, useState, useCallback} from "react";
import {
    Box, Typography, Button, Table, TableHead, TableBody, TableRow, TableCell, TextField, Stack, Dialog,
    DialogTitle, DialogContent, DialogActions, IconButton
} from "@mui/material";
import {DatePicker, LocalizationProvider} from "@mui/x-date-pickers";
import {AdapterDayjs} from "@mui/x-date-pickers/AdapterDayjs";
import dayjs from "dayjs";
import "dayjs/locale/id";
import {getDocs, query, where, collectionGroup, doc, updateDoc, deleteDoc} from "firebase/firestore";
import {db} from "../config/firebase";

export default function ViewDAS({akun, programa}) {
    const [openEmptyDialog, setOpenEmptyDialog] = useState(false);
    const [openEmptyProDialog, setOpenEmptyProDialog] = useState(false);
    const [openEditDialog, setOpenEditDialog] = useState(false);
    const [openInfoDialog, setOpenInfoDialog] = useState(false);
    const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
    const [openDoneDialog, setOpenDoneDialog] = useState(false);

    const [selectedAcara, setSelectedAcara] = useState(null);
    const [editedPukul, setEditedPukul] = useState('');
    const [editedNamaAcara, setEditedNamaAcara] = useState('');
    const [editedFrame, setEditedFrame] = useState('');
    const [editedKeterangan, setEditedKeterangan] = useState('');
    const [catatanPenyiar, setCatatanPenyiar] = useState('');

    const [tanggal, setTanggal] = useState(dayjs());

    const [das, setDas] = useState([]);

    const getAllAcara = useCallback(async () => {
        try {
            const q = query(
                collectionGroup(db, "listAcara"),
                where("tanggal", "==", tanggal.format("DD-MM-YYYY")),
                where("programa", "==", programa)
            );

            const snap = await getDocs(q);
            const result = snap.docs.map((doc) => ({
                ...doc.data(),
                id: doc.id,
            }));

            if (result.length === 0) {
                setOpenEmptyDialog(true); // 🔥 tampilkan dialog kosong
            }

            setDas(result);
        } catch (error) {
            console.error(error);
        }
    }, [tanggal, programa])

    useEffect(() => {
        getAllAcara();
    }, [getAllAcara])

    const groupedByDaypart = das.reduce((acc, acara) => {
        const key = acara.daypart;
        if (!acc[key]) acc[key] = [];
        acc[key].push(acara);
        return acc;
    }, {});

    const handleOpenEdit = (acara) => {
        setSelectedAcara(acara);
        setEditedPukul(acara.pukul);
        setEditedNamaAcara(acara.namaAcara);
        setEditedFrame(acara.frame);
        setEditedKeterangan(acara.keterangan);
        setOpenEditDialog(true);
    };

    const handleOpenInfo = (acara) => {
        setSelectedAcara(acara);
        setOpenInfoDialog(true);
    };

    const handleOpenDelete = (acara) => {
        setSelectedAcara(acara);
        setOpenDeleteDialog(true);
    };

    const handleOpenDone = (acara) => {
        setSelectedAcara(acara)
        setOpenDoneDialog(true);
    }

    const handleCloseDialogs = () => {
        setOpenEditDialog(false);
        setOpenInfoDialog(false);
        setOpenDeleteDialog(false);
        setOpenDoneDialog(false);
        setSelectedAcara(null);
        setCatatanPenyiar(null);
    };

    const handleSaveEdit = async () => {
        try {
            const docRef = doc(db, "das", programa, tanggal.format("DD-MM-YYYY"), selectedAcara.daypart, "listAcara", selectedAcara.id);
            await updateDoc(docRef, {
                pukul: editedPukul,
                namaAcara: editedNamaAcara,
                keterangan: editedKeterangan,
                frame: editedFrame,
                editedBy: akun?.namaAkun || "Unknown",
                editedAt: dayjs().format("DD-MM-YYYY, HH:mm")
            });
            alert("Acara berhasil diperbarui");
            getAllAcara();
            handleCloseDialogs();
        } catch (error) {
            console.error("Gagal update acara:", error);
        }
    };

    const handleDone = async () => {
        try {
            const docRef = doc(db, "das", programa, tanggal.format("DD-MM-YYYY"), selectedAcara.daypart, "listAcara", selectedAcara.id);
            await updateDoc(docRef, {
                isDone: true,
                catatanPenyiar: catatanPenyiar,
                doneBy: akun?.namaAkun || "Unknown",
                doneAt: dayjs().format("DD-MM-YYYY, HH:mm")
            });
            alert("Acara telah selesai, Terima Kasih!");
            getAllAcara();
            handleCloseDialogs();
        } catch (error) {
            console.error("Gagal update acara:", error);
        }
    };

    const handleDelete = async () => {
        try {
            const docRef = doc(
                db,
                "das",
                programa,
                tanggal.format("DD-MM-YYYY"),
                selectedAcara.daypart,
                "listAcara",
                selectedAcara.id
            );

            await deleteDoc(docRef);

            alert("Acara berhasil dihapus");
            handleCloseDialogs(); // Tutup dialog atau refresh UI
        } catch (error) {
            console.error("Gagal menghapus acara:", error);
        }
    };

    return (
        <>
        <Box
            sx={{
                p: 2,
                display: 'flex',
                mt: 3,
                mx: 2
            }}>
            <Box sx={{ flexGrow: 1 }}>
                <Typography variant="h5" >Daftar Acara Siaran {programa}</Typography>
                <Typography variant="h6">
                    {dayjs(tanggal).locale("id").format("dddd, D MMMM YYYY")}
                </Typography>
            </Box>
            <form
                style={{margin: "0.5em 0em", display: 'flex', gap: 16}}>
                <LocalizationProvider dateAdapter={AdapterDayjs}>
                    <DatePicker
                        value={tanggal}
                        onChange={(newValue) => setTanggal(newValue)}
                    />
                </LocalizationProvider>
            </form>
        </Box>
            {Object.entries(groupedByDaypart).map(([daypart, acaraList]) => {
                    const sortedList = [...acaraList].sort((a, b) => {
                        return a.pukul.localeCompare(b.pukul);
                    })
                    return (
                        <Box key={daypart} sx={{mb: 4, mx: 4}}>
                            <Typography variant="h6">{daypart}</Typography>
                            <Table>
                                <TableHead>
                                    <TableRow>
                                        <TableCell sx={{width: "5%", fontWeight: "bold"}}>Pukul</TableCell>
                                        <TableCell sx={{width: "27%", fontWeight: "bold"}}>Nama Acara</TableCell>
                                        <TableCell sx={{width: "18%", fontWeight: "bold"}}>Frame</TableCell>
                                        <TableCell sx={{width: "40%", fontWeight: "bold"}}>Keterangan</TableCell>
                                        <TableCell sx={{width: "20%", fontWeight: "bold"}}>Aksi</TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {sortedList.map((acara) => (
                                        <TableRow key={acara.id} sx={{bgcolor: acara.isDone ? "#d3d3d3" : "#e0f2fe"}}>
                                            <TableCell sx={{
                                                whiteSpace: "nowrap",
                                                overflow: "hidden",
                                                textOverflow: "ellipsis"
                                            }}>{acara.pukul}</TableCell>
                                            <TableCell sx={{
                                                whiteSpace: "pre-wrap",
                                                wordBreak: "break-word"
                                            }}>{acara.namaAcara}</TableCell>
                                            <TableCell sx={{
                                                whiteSpace: "pre-wrap",
                                                wordBreak: "break-word"
                                            }}>{acara.frame}</TableCell>
                                            <TableCell sx={{
                                                whiteSpace: "pre-wrap",
                                                wordBreak: "break-word"
                                            }}>{acara.keterangan}</TableCell>
                                            <TableCell>
                                                <Stack direction="row" spacing={1}>
                                                    <Button variant="outlined" onClick={() => handleOpenInfo(acara)}>
                                                        Info
                                                    </Button>
                                                    {/*{acara.isDone ? "" : ()}*/}
                                                    {!acara.isDone && (
                                                        <>
                                                            <Button variant="contained"
                                                                    onClick={() => handleOpenEdit(acara)}>
                                                                Edit
                                                            </Button>
                                                            {
                                                                akun.tipeAkun === "Perencana" ? (
                                                                    <IconButton aria-label="delete" size="large"
                                                                                color="error"
                                                                                onClick={() => handleOpenDelete(acara)}>
                                                                    </IconButton>
                                                                ) : (
                                                                    <Button variant="contained" color="success"
                                                                            onClick={() => handleOpenDone(acara)}>Selesai</Button>
                                                                )
                                                            }
                                                        </>
                                                    )}
                                                </Stack>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </Box>)
                }
            )}
            <Dialog open={openEditDialog} onClose={handleCloseDialogs}>
                <DialogTitle>Edit Acara</DialogTitle>
                <DialogContent>
                    <TextField label="Pukul" fullWidth margin="dense" value={editedPukul}
                               onChange={(e) => setEditedPukul(e.target.value)}/>
                    <TextField label="Nama Acara" fullWidth margin="dense" value={editedNamaAcara}
                               onChange={(e) => setEditedNamaAcara(e.target.value)}/>
                    <TextField label="Frame Acara" fullWidth margin="dense" value={editedFrame}
                               onChange={(e) => setEditedFrame(e.target.value)}/>
                    <TextField
                        label="Keterangan"
                        fullWidth
                        margin="dense"
                        value={editedKeterangan}
                        multiline
                        minRows={3}
                        onChange={(e) => setEditedKeterangan(e.target.value)}/>
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleCloseDialogs}>Batal</Button>
                    <Button onClick={handleSaveEdit} variant="contained" color="primary">Simpan</Button>
                </DialogActions>
            </Dialog>

            <Dialog open={openInfoDialog} onClose={handleCloseDialogs}>
                <DialogTitle>Informasi Acara</DialogTitle>
                <DialogContent dividers>
                    {selectedAcara && (
                        <Table size="small">
                            <TableBody>
                                {/* Pukul Acara */}
                                <TableRow>
                                    <TableCell sx={{fontWeight: "bold", width: "40%"}}>
                                        Pukul Acara
                                    </TableCell>
                                    <TableCell>{selectedAcara.pukul}</TableCell>
                                </TableRow>

                                {/* Nama Acara */}
                                <TableRow>
                                    <TableCell sx={{fontWeight: "bold"}}>Nama Acara</TableCell>
                                    <TableCell>{selectedAcara.namaAcara}</TableCell>
                                </TableRow>

                                <TableRow>
                                    <TableCell sx={{fontWeight: "bold"}}>Frame</TableCell>
                                    <TableCell>{selectedAcara.frame}</TableCell>
                                </TableRow>

                                {/* Keterangan */}
                                <TableRow>
                                    <TableCell sx={{fontWeight: "bold"}}>Keterangan</TableCell>
                                    <TableCell>{selectedAcara.keterangan}</TableCell>
                                </TableRow>

                                {/* Disusun oleh */}
                                <TableRow>
                                    <TableCell sx={{fontWeight: "bold"}}>Disusun oleh</TableCell>
                                    <TableCell>{selectedAcara.createdByName}</TableCell>
                                </TableRow>

                                {/* Disusun tanggal */}
                                <TableRow>
                                    <TableCell sx={{fontWeight: "bold"}}>Disusun tanggal</TableCell>
                                    <TableCell>{selectedAcara.createdAt}</TableCell>
                                </TableRow>

                                {/* Telah diedit */}

                                {selectedAcara.editedBy && (
                                    <TableRow>
                                        <TableCell sx={{fontWeight: "bold"}}>Telah diedit oleh</TableCell>
                                        <TableCell>{selectedAcara.editedBy} pada {selectedAcara.editedAt}</TableCell>
                                    </TableRow>
                                )}

                                {/* Status penyiaran */}

                                {
                                    selectedAcara.isDone ? (
                                        <>
                                            <TableRow>
                                                <TableCell sx={{fontWeight: "bold"}}>Status Penyiaran</TableCell>
                                                <TableCell>{selectedAcara.doneBy}</TableCell>
                                            </TableRow>
                                            <TableRow>
                                                <TableCell sx={{fontWeight: "bold"}}>Catatan Penyiar</TableCell>
                                                <TableCell>{selectedAcara.catatanPenyiar}</TableCell>
                                            </TableRow>
                                        </>
                                    ) : (
                                        <TableRow>
                                            <TableCell sx={{fontWeight: "bold"}}>Status Penyiaran</TableCell>
                                            <TableCell>Belum disiarkan</TableCell>
                                        </TableRow>
                                    )
                                }

                            </TableBody>
                        </Table>
                    )}
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleCloseDialogs}>Tutup</Button>
                </DialogActions>
            </Dialog>

            <Dialog open={openEmptyDialog} onClose={() => setOpenEmptyDialog(false)}>
                <DialogTitle>Data Tidak Ditemukan</DialogTitle>
                <DialogContent>
                    <Typography>
                        Belum ada Daftar Acara Siaran <strong>{programa}</strong> pada
                        tanggal <strong>{tanggal.format("DD-MM-YYYY")}</strong>!
                    </Typography>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setOpenEmptyDialog(false)} color="primary">Tutup</Button>
                </DialogActions>
            </Dialog>

            <Dialog open={openEmptyProDialog} onClose={() => setOpenEmptyProDialog(false)}>
                <DialogTitle>Programa Belum Dipilih</DialogTitle>
                <DialogContent>
                    <Typography>
                        Harap pilih Programa terlebih dulu!
                    </Typography>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setOpenEmptyProDialog(false)} color="primary">Tutup</Button>
                </DialogActions>
            </Dialog>

            <Dialog open={openDeleteDialog} onClose={handleCloseDialogs}>
                <DialogTitle>Hapus Acara</DialogTitle>
                <DialogContent>
                    <Typography>
                        Yakin untuk menghapus acara?
                    </Typography>
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleCloseDialogs}>Batal</Button>
                    <Button onClick={handleDelete} variant="contained" color="error">Hapus</Button>
                </DialogActions>
            </Dialog>

            <Dialog open={openDoneDialog} onClose={handleCloseDialogs}>
                <DialogTitle>Konfirmasi Tindakan</DialogTitle>
                <DialogContent>
                    <Typography gutterBottom>
                        Jadikan status acara sudah selesai disiarkan?
                        Jika status acara sudah selesai, <strong>tidak dapat diedit atau dihapus lagi!</strong>
                    </Typography>
                    <Typography>
                        Berikan catatan jika diperlukan
                    </Typography>
                    <TextField
                        label="Catatan Penyiar"
                        fullWidth
                        margin="dense"
                        value={catatanPenyiar}
                        multiline
                        minRows={3}
                        onChange={(e) => setCatatanPenyiar(e.target.value)}/>
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleCloseDialogs}>Batal</Button>
                    <Button onClick={handleDone} variant="contained" color="success">Selesai</Button>
                </DialogActions>
            </Dialog>
        </>
    );
}