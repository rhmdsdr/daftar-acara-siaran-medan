import React, {useState} from "react";
import {
    Box, Typography, Button, Table, TableHead, TableBody, TableRow, TableCell, Autocomplete, TextField, Stack, Dialog,
    DialogTitle, DialogContent, DialogActions, IconButton
} from "@mui/material";
import DeleteIcon from '@mui/icons-material/Delete';
import {DatePicker, LocalizationProvider} from "@mui/x-date-pickers";
import {AdapterDayjs} from "@mui/x-date-pickers/AdapterDayjs";
import dayjs from "dayjs";
import {getDocs, query, where, collectionGroup, doc, updateDoc, deleteDoc} from "firebase/firestore";
import {db} from "../config/firebase";

function SearchDAS({akun}) {
    const [openEmptyDialog, setOpenEmptyDialog] = useState(false);
    const [openEmptyProDialog, setOpenEmptyProDialog] = useState(false);
    const [openEditDialog, setOpenEditDialog] = useState(false);
    const [openInfoDialog, setOpenInfoDialog] = useState(false);
    const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
    const [openDoneDialog, setOpenDoneDialog] = useState(false);
    const [selectedAcara, setSelectedAcara] = useState(null);
    const [editedPukul, setEditedPukul] = useState('');
    const [editedNamaAcara, setEditedNamaAcara] = useState('');
    const [editedKeterangan, setEditedKeterangan] = useState('');
    const [catatanPenyiar, setCatatanPenyiar] = useState('');

    const listpro = [
        'PRO 1', 'PRO 2', 'PRO 4'
    ]
    const [programa, setPrograma] = useState("");

    let date = new Date();
    const [tanggal, setTanggal] = useState(dayjs(date));

    const [das, setDas] = useState([]);

    const getAllAcara = async (e) => {
        e.preventDefault();
        if (programa === null) {
            setOpenEmptyProDialog(true);
            return;
        }

        try {
            const q = query(
                collectionGroup(db, "listAcara"),
                where("tanggal", "==", tanggal.format("DD-MM-YYYY")),
                where("programa", "==", programa)
            )

            const snap = await getDocs(q);
            const result = await snap.docs.map(doc => ({
                ...doc.data(),
                id: doc.id,
            }));

            if (result.length === 0) {
                setOpenEmptyDialog(true); // 🔥 tampilkan dialog kosong
            }

            setDas(result)
        } catch (error) {
            console.log(error);
        }
    }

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
    };

    const handleSaveEdit = async () => {
        try {
            const docRef = doc(db, "das", programa, tanggal.format("DD-MM-YYYY"), selectedAcara.daypart, "listAcara", selectedAcara.id);
            await updateDoc(docRef, {
                pukul: editedPukul,
                namaAcara: editedNamaAcara,
                keterangan: editedKeterangan,
                editedBy: akun?.namaAkun || "Unknown",
                editedAt: dayjs().format("DD-MM-YYYY, HH:mm")
            });
            alert("Acara berhasil diperbarui");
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
        <Box
            sx={{
                p: 2,
                border: "1px solid grey",
                borderRadius: 1,
                bgcolor: '#FEFEFE'
            }}>
            <Typography variant="h5">Pencarian DAS</Typography>

            <form
                style={{margin: "0.5em 0em", display: 'flex', gap: 16}}>
                <Autocomplete
                    disablePortal
                    options={listpro}
                    sx={{width: 300}}
                    onChange={(event, value) => setPrograma(value)}
                    renderInput={(params) =>
                        <TextField {...params} label="Programa"/>}
                />
                <LocalizationProvider dateAdapter={AdapterDayjs}>
                    <DatePicker
                        value={tanggal}
                        onChange={(newValue) => setTanggal(newValue)}
                        label="Tanggal"
                    />
                </LocalizationProvider>
                <Button type="submit" variant="contained" size="large" onClick={getAllAcara}>Cari</Button>
            </form>
            {Object.entries(groupedByDaypart).map(([daypart, acaraList]) => {
                    const sortedList = [...acaraList].sort((a, b) => {
                        // Jika pukul disimpan sebagai string "HH:mm", kita bisa bandingkan langsung
                        return a.pukul.localeCompare(b.pukul);
                    })
                    return (
                        <Box key={daypart}>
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
                                                                        <DeleteIcon/>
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
                                {/*{Object.entries(selectedAcara).map(([key, value]) => (*/}
                                {/*    <TableRow key={key}>*/}
                                {/*        <TableCell*/}
                                {/*            sx={{ fontWeight: "bold", whiteSpace: "nowrap", width: "40%" }}*/}
                                {/*        >*/}
                                {/*            {key}*/}
                                {/*        </TableCell>*/}
                                {/*        <TableCell>{String(value)}</TableCell>*/}
                                {/*    </TableRow>*/}
                                {/*))}*/}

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

                                {/* Status Penyiaran */}

                                {/* Telah Diedit oleh (hanya jika ada datanya) */}
                                {selectedAcara.editedBy && (
                                    <TableRow>
                                        <TableCell sx={{fontWeight: "bold"}}>Telah diedit oleh</TableCell>
                                        <TableCell>{selectedAcara.editedBy} pada {selectedAcara.editedAt}</TableCell>
                                    </TableRow>
                                )}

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
        </Box>
    );
}

export default SearchDAS;