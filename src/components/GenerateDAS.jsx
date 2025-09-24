import React, {useState} from "react";
import {
    Box, Typography, Button, Table, TableHead, TableBody, TableRow, TableCell, Autocomplete, TextField, Dialog,
    DialogTitle, DialogContent, DialogActions,
} from "@mui/material";
import {DatePicker, LocalizationProvider} from "@mui/x-date-pickers";
import {AdapterDayjs} from "@mui/x-date-pickers/AdapterDayjs";
import dayjs from "dayjs";
import {collection, doc, writeBatch} from "firebase/firestore";
import {db} from "../config/firebase";
import {v4 as uuidv4} from 'uuid';

function GenerateDAS({akun}) {
    const listpro = [
        'PRO 1', 'PRO 2', 'PRO 4'
    ]
    const [programa, setPrograma] = useState("");

    let date = new Date();
    const [tanggal, setTanggal] = useState(dayjs(date));

    const listdaypart = [
        'Daypart I', 'Daypart II', 'Daypart III', 'Daypart IV'
    ]
    const [daypart, setDaypart] = useState("");
    const [temp, setTemp] = useState([]);
    const [openDialog, setOpenDialog] = useState(false)

    const [selectedDAS, setSelectedDAS] = useState({})

    const [newDas, setNewDas] = useState({pukul: "", namaAcara: "", keterangan: ""});

    const [openAddDialog, setOpenAddDialog] = useState(false);
    const [openSaveDialog, setOpenSaveDialog] = useState(false);

    const handleClickOpen = (das) => {
        setSelectedDAS(das);
        setOpenDialog(true)
    }

    const handleClose = () => {
        setOpenDialog(false)
    }

    const handleChange = (e) => {
        setSelectedDAS({
            ...selectedDAS,
            [e.target.name]: e.target.value
        })
    }

    const handleSave = () => {
        setTemp((prev) =>
            prev.map((item) =>
                item.namaAcara === selectedDAS.namaAcara ? selectedDAS : item
            )
        )
        setOpenDialog(false)
    }

    const initDasPro1DaypartI = [
        {
            pukul: "04:45",
            namaAcara: "Buka Siaran",
            frame: "Live / Rekaman",
            keterangan: "Mars Jakarta\nCall Buka Siaran\nIndonesia Raya"
        },
        {
            pukul: "05:05",
            namaAcara: "Mutiara Pagi",
            frame: "Rekaman",
            keterangan: "Bersama: Ust. Zulfadhli\nTopik: Sifat Huruf Dzatiyah"
        },
        {
            pukul: "06:00",
            namaAcara: "Warta Berita Daerah",
            frame: "Live / Rekaman",
            keterangan: "Info Harga Pasar, \nDisampaikan oleh: BMKG Deli Serdang"
        },
        {
            pukul: "07:00",
            namaAcara: "Warta Berita Sentral",
            frame: "Relay PRO 3",
            keterangan: "Pembaca Berita: Joko Saputra"
        },
        {
            pukul: "07:30",
            namaAcara: "Medan Pagi Ini",
            frame: "Rekaman",
            keterangan: "Pemutaran Lagu Sountrack Film 'Believe: Takdir, Mimpi, Keberanian'\nJudul Lagu: 'Cinta Sejati Takkan Mati'\nSpot Kerjasama: \nILM: \nFiller/Tips: "
        },
        {
            pukul: "08:00",
            namaAcara: "Dialog Aspirasi Sumut",
            frame: "Live",
            keterangan: "Tema: 435 Tahun Kota Medan Menjaga Identitas Tanah Melayu Deli\nPemateri:\n1. Datuk Rustam - Kedatukan Suka Piring\n2. Dr. H. Sakhyan Asmara, MSP - Tokoh Masyarakat Melayu Kota Medan\nHost: Ricky Subandi"
        },
        {
            pukul: "09:00",
            namaAcara: "Musik Info",
            frame: "Live / Rekaman",
            keterangan: "Cek Fakta dan Info Cuaca\nSpot Kerjasama: \nILM: \nFiller/Tips: "
        },
    ]

    const initDasPro1DaypartII = [
        {
            pukul: "10:00",
            namaAcara: "JELITA - Jelajah Inspirasi Wanita",
            frame: "Live",
            keterangan: "Bersama: Syarifah Syahban\nHost: Asmarani Aidina"
        },
        {
            pukul: "11:00",
            namaAcara: "Dinamika Olahraga",
            frame: "Relay Pro 3",
            keterangan: "Pembaca Berita: Hana Pratiwi"
        },
        {
            pukul: "11:30",
            namaAcara: "Medan Siang Ini",
            frame: "Live / Rekaman",
            keterangan: "\nSpot Kerjasama: \nILM: \nFiller/Tips: "
        },
        {
            pukul: "12:00",
            namaAcara: "Obrolan Medan Siang Ini",
            frame: "Live / Rekaman",
            keterangan: "\nSpot Kerjasama: \nILM: \nFiller/Tips: "
        },
        {pukul: "13:00", namaAcara: "Lintas Mega Tol", frame: "Live", keterangan: "Dibacakan oleh: "},
        {
            pukul: "13:30",
            namaAcara: "Muterin Lagu Indonesia",
            frame: "Live / Rekaman",
            keterangan: "\nSpot Kerjasama: \nILM: \nFiller/Tips: "
        },
        {
            pukul: "14:00",
            namaAcara: "Cek Fakta",
            frame: "Live / Rekaman",
            keterangan: "\nSpot Kerjasama: \nILM: \nFiller/Tips: "
        },
    ]

    const initDasPro1DaypartIII = [
        {
            pukul: "15:00",
            namaAcara: "Medan Sore Ini",
            frame: "Live / Rekaman",
            keterangan: "\nSpot Kerjasama: \nILM: \nFiller/Tips: "
        },
        {pukul: "16:00", namaAcara: "Berita Daerah", frame: "Live", keterangan: "Dibacakan oleh: "},
        {
            pukul: "16:30",
            namaAcara: "Kentongan",
            frame: "Live / Rekaman",
            keterangan: "\nSpot Kerjasama: \nILM: \nFiller/Tips: "
        },
        {
            pukul: "17:00",
            namaAcara: "Check Fakta + Musik Info",
            frame: "Live / Rekaman",
            keterangan: "\nSpot Kerjasama: \nILM: \nFiller/Tips: "
        },
        {
            pukul: "18:00",
            namaAcara: "Jelang Maghrib",
            frame: "Rekaman",
            keterangan: "\nSpot Kerjasama: \nILM: \nFiller/Tips: "
        },
        {
            pukul: "18:30",
            namaAcara: "One Day One Ayat",
            frame: "Rekaman",
            keterangan: "\nSpot Kerjasama: \nILM: \nFiller/Tips: "
        },
    ]

    const initDasPro1DaypartIV = [
        {
            pukul: "19:00",
            namaAcara: "Berita Sentral PRO 3",
            frame: "Relay PRO 3",
            keterangan: "Topik Berita Utama:\n1. Sistem DAS Terbaru \n2. Latsar CPNS Berlangsung Lancar"
        },
        {pukul: "20:00", namaAcara: "Drama Radio", frame: "Rekaman", keterangan: "Judul: 23-23"},
        {
            pukul: "21:00",
            namaAcara: "Teras PRO 1 (Temu Ramah Komunitas)",
            frame: "Live / Rekaman",
            keterangan: "Narasumber: \nTopik: \nSpot Kerjasama: \nILM: \nFiller/Tips: "
        },
        {
            pukul: "22:00",
            namaAcara: "Ruang Rindu",
            frame: "Live / Rekaman",
            keterangan: "\nSpot Kerjasama: \nILM: \nFiller/Tips: "
        },
        {
            pukul: "23:00",
            namaAcara: "Just Music",
            frame: "Live / Rekaman",
            keterangan: "\nSpot Kerjasama: \nILM: \nFiller/Tips: "
        },
        {
            pukul: "23:50",
            namaAcara: "Renungan Malam",
            frame: "Rekaman",
            keterangan: "Judul: Kejarlah Dunia, Tapi Jangan Lupakan Akhirat"
        },
        {pukul: "23:55", namaAcara: "Tutup Siaran", frame: "Rekaman", keterangan: "Love Ambon + Bagimu Negeri"},
    ]

    const initDasPro2DaypartI = [
        {
            pukul: "05:00",
            namaAcara: "Buka Siaran",
            frame: "Live / Rekaman",
            keterangan: "Mars Jakarta\nCall Buka Siaran\nIndonesia Raya"
        },
        {
            pukul: "05:05",
            namaAcara: "Inspirasi Qolbu",
            frame: "Live / Rekaman",
            keterangan: "Spot Kerjasama: \nILM: \nFiller/Tips: "
        },
        {pukul: "06:00", namaAcara: "Info PRO 2", frame: "Live", keterangan: "Dibacakan oleh: "},
        {
            pukul: "06:05",
            namaAcara: "Selamat Pagi Teman PRO 2 (Anak Medan)",
            frame: "Live / Rekaman",
            keterangan: "Spot Kerjasama: \nILM: \nFiller/Tips: "
        },
        {
            pukul: "07:30",
            namaAcara: "Acem (Apa Ceritamu)",
            frame: "Live / Rekaman",
            keterangan: "Spot Kerjasama: \nILM: \nFiller/Tips: "
        },
        {
            pukul: "09:00",
            namaAcara: "Music Livechat Nasional",
            frame: "Live / Rekaman",
            keterangan: "Spot Kerjasama: \nILM: \nFiller/Tips: "
        },
    ]

    const initDasPro2DaypartII = [
        {
            pukul: "10:00",
            namaAcara: "PRO 2 Hits List",
            frame: "Live / Rekaman",
            keterangan: "Spot Kerjasama: \nILM: \nFiller/Tips: "
        },
        {
            pukul: "12:00",
            namaAcara: "Santai Siang - Info Kuliner dan UMKM",
            frame: "Live / Rekaman",
            keterangan: "Spot Kerjasama: \nILM: \nFiller/Tips: "
        },
        {pukul: "13:00", namaAcara: "Info Olahraga", frame: "Live", keterangan: "Dibacakan oleh: "},
        {
            pukul: "14:00",
            namaAcara: "Info Entertainment",
            frame: "Live / Rekaman",
            keterangan: "Spot Kerjasama: \nILM: \nFiller/Tips: "
        },
        {
            pukul: "15:00",
            namaAcara: "Musik Info (Lokal)",
            frame: "Live / Rekaman",
            keterangan: "Spot Kerjasama: \nILM: \nFiller/Tips: "
        },
    ]

    const initDasPro2DaypartIII = [
        {
            pukul: "16:00",
            namaAcara: "Info PRO 2 + Sore Ceria",
            frame: "Live",
            keterangan: "Dibacakan oleh: \nSpot Kerjasama: \nILM: \nFiller/Tips: "
        },
        {
            pukul: "17:00",
            namaAcara: "Musik Info",
            frame: "Live / Rekaman",
            keterangan: "Spot Kerjasama: \nILM: \nFiller/Tips: "
        },
        {
            pukul: "18:00",
            namaAcara: "Jelang Maghrib",
            frame: "Live / Rekaman",
            keterangan: "Spot Kerjasama: \nILM: \nFiller/Tips: "
        },
        {
            pukul: "19:00",
            namaAcara: "Behind The Song (BTS)",
            frame: "Live / Rekaman",
            keterangan: "Spot Kerjasama: \nILM: \nFiller/Tips: "
        },
    ]

    const initDasPro2DaypartIV = [
        {
            pukul: "20:00",
            namaAcara: "Info PRO 2 + Special Segmen: Komunitas",
            frame: "Live / Rekaman",
            keterangan: "Dibacakan oleh: \nSpot Kerjasama: \nILM: \nFiller/Tips: "
        },
        {
            pukul: "21:00",
            namaAcara: "Sharing Time",
            frame: "Live / Rekaman",
            keterangan: "Dibacakan oleh: \nSpot Kerjasama: \nILM: \nFiller/Tips: "
        },
        {
            pukul: "22:00",
            namaAcara: "Curhat Pro 2",
            frame: "Live / Rekaman",
            keterangan: "Dibacakan oleh: \nSpot Kerjasama: \nILM: \nFiller/Tips: "
        },
        {
            pukul: "23:00",
            namaAcara: "Just Music",
            frame: "Live / Rekaman",
            keterangan: "Dibacakan oleh: \nSpot Kerjasama: \nILM: \nFiller/Tips: "
        },
        {
            pukul: "23:50",
            namaAcara: "Pesan Malam",
            frame: "Rekaman",
            keterangan: "Judul: Kejarlah Dunia, Tapi Jangan Lupakan Akhirat"
        },
        {pukul: "23:55", namaAcara: "Tutup Siaran", frame: "Rekaman", keterangan: "Love Ambon + Bagimu Negeri"},
    ]

    const initDasPro4DaypartI = [
        {
            pukul: "04.45",
            namaAcara: "Buka Siaran",
            frame: "Live / Rekaman",
            keterangan: "Mars Jakarta\nCall Buka Siaran\nIndonesia Raya"
        },
        {
            pukul: "05:00",
            namaAcara: "Religi Pagi (Islami) PRO 4 Medan",
            frame: "Live / Rekaman",
            keterangan: "Spot Kerjasama: \nILM: \nFiller/Tips: "
        },
        {
            pukul: "05:30",
            namaAcara: "Mutiara Pagi",
            frame: "Relay PRO 1",
            keterangan: "Bersama: Ust. Zulfadhli\nTopik: Sifat Huruf Dzatiyah"
        },
        {
            pukul: "06:00",
            namaAcara: "Kabar Berita - Informasi Sumut",
            frame: "Live / Rekaman",
            keterangan: "Dibacakan oleh: \nSpot Kerjasama: \nILM: \nFiller/Tips: "
        },
        {
            pukul: "07:30",
            namaAcara: "Kabar Berita - Hari Ini Dalam Sejarah",
            frame: "Live / Rekaman",
            keterangan: "Dibacakan oleh: \nSpot Kerjasama: \nILM: \nFiller/Tips: "
        },
        {
            pukul: "08:00",
            namaAcara: "Kabar Berita - MARKOBAR (Mari Kita Ngobrol dan Berbagi Kabar)",
            frame: "Live / Rekaman",
            keterangan: "Dibacakan oleh: \nSpot Kerjasama: \nILM: \nFiller/Tips: "
        },
        {
            pukul: "09:00",
            namaAcara: "Kabar Berita - Obrolan Komunitas Nusantara",
            frame: "Live / Rekaman",
            keterangan: "Dibacakan oleh: \nSpot Kerjasama: \nILM: \nFiller/Tips: "
        },
    ]

    const initDasPro4DaypartII = [
        {
            pukul: "10:00",
            namaAcara: "Rencah Nusantara (Musik-Infokuliner)",
            frame: "Live / Rekaman",
            keterangan: "Dibacakan oleh: \nSpot Kerjasama: \nILM: \nFiller/Tips: "
        },
        {
            pukul: "11:00",
            namaAcara: "Kabar Berita - Etalase 88,4 (Obrolan UMKM)",
            frame: "Live / Rekaman",
            keterangan: "Dibacakan oleh: \nSpot Kerjasama: \nILM: \nFiller/Tips: "
        },
        {
            pukul: "12:00",
            namaAcara: "Kabar Berita - Musik Info",
            frame: "Live / Rekaman",
            keterangan: "Dibacakan oleh: \nSpot Kerjasama: \nILM: \nFiller/Tips: "
        },
        {
            pukul: "13:00",
            namaAcara: "Kabar Berita - Siaran Budaya Nusantara",
            frame: "Live / Rekaman",
            keterangan: "Dibacakan oleh: \nSpot Kerjasama: \nILM: \nFiller/Tips: "
        },
        {
            pukul: "14:00",
            namaAcara: "Kabar Berita - Musik Info (Lifestyle)",
            frame: "Live / Rekaman",
            keterangan: "Dibacakan oleh: \nSpot Kerjasama: \nILM: \nFiller/Tips: "
        },
    ]

    const initDasPro4DaypartIII = [
        {
            pukul: "15:00",
            namaAcara: "Kabar Berita - Pro Dangdut",
            frame: "Live / Rekaman",
            keterangan: "Dibacakan oleh: \nSpot Kerjasama: \nILM: \nFiller/Tips: "
        },
        {
            pukul: "16:00",
            namaAcara: "Kabar Berita - Lanjutan Pro Dangdut",
            frame: "Live / Rekaman",
            keterangan: "Dibacakan oleh: \nSpot Kerjasama: \nILM: \nFiller/Tips: "
        },
        {
            pukul: "17:00",
            namaAcara: "Kabar Berita - Musik Info",
            frame: "Live / Rekaman",
            keterangan: "Dibacakan oleh: \nSpot Kerjasama: \nILM: \nFiller/Tips: "
        },
        {
            pukul: "17:00",
            namaAcara: "Mutiara Sore Pro 4",
            frame: "Live / Rekaman",
            keterangan: "Bersama: Ust. Zulfadhli\nTopik: Sifat Huruf Dzatiyah"
        },
        {
            pukul: "18:00",
            namaAcara: "Jelang Maghrib",
            frame: "Live / Rekaman",
            keterangan: "Spot Kerjasama: \nILM: \nFiller/Tips: "
        },
        {
            pukul: "19:00",
            namaAcara: "Kabar Berita - Ragam Irama Nusantara Gondangdia",
            frame: "Relay PRO 4 Jakarta",
            keterangan: "Spot Kerjasama: \nILM: \nFiller/Tips: "
        },
    ]

    const initDasPro4DaypartIV = [
        {
            pukul: "20:00",
            namaAcara: "Drama Legenda",
            frame: "Live / Rekaman",
            keterangan: "Judul: Seludon Yaki Yamus\nSpot Kerjasama: \nILM: \nFiller/Tips: "
        },
        {
            pukul: "20.15",
            namaAcara: "Obrolan Resam Melayu",
            frame: "Live / Rekaman",
            keterangan: "Spot Kerjasama: \nILM: \nFiller/Tips: "
        },
        {
            pukul: "21:30",
            namaAcara: "Musik Keroncong Indonesia",
            frame: "Live / Rekaman",
            keterangan: "Spot Kerjasama: \nILM: \nFiller/Tips: "
        },
        {
            pukul: "22:00",
            namaAcara: "Sapa Malam Pro 4",
            frame: "Live / Rekaman",
            keterangan: "Spot Kerjasama: \nILM: \nFiller/Tips: "
        },
        {
            pukul: "23:50",
            namaAcara: "Renungan Malam",
            frame: "Rekaman",
            keterangan: "Judul: Kejarlah Dunia, Tapi Jangan Lupakan Akhirat"
        },
        {pukul: "23:55", namaAcara: "Tutup Siaran", frame: "Rekaman", keterangan: "Love Ambon + Bagimu Negeri"},
    ]

    let stringRef = "das";

    const generateDAS = (e) => {
        e.preventDefault();
        setTemp([])

        if (programa === 'PRO 1' && daypart === 'Daypart I') {
            setTemp(initDasPro1DaypartI)
        }
        if (programa === 'PRO 1' && daypart === 'Daypart II') {
            setTemp(initDasPro1DaypartII)
        }
        if (programa === 'PRO 1' && daypart === 'Daypart III') {
            setTemp(initDasPro1DaypartIII)
        }
        if (programa === 'PRO 1' && daypart === 'Daypart IV') {
            setTemp(initDasPro1DaypartIV)
        }
        if (programa === 'PRO 2' && daypart === 'Daypart I') {
            setTemp(initDasPro2DaypartI)
        }
        if (programa === 'PRO 2' && daypart === 'Daypart II') {
            setTemp(initDasPro2DaypartII)
        }
        if (programa === 'PRO 2' && daypart === 'Daypart III') {
            setTemp(initDasPro2DaypartIII)
        }
        if (programa === 'PRO 2' && daypart === 'Daypart IV') {
            setTemp(initDasPro2DaypartIV)
        }
        if (programa === 'PRO 4' && daypart === 'Daypart I') {
            setTemp(initDasPro4DaypartI)
        }
        if (programa === 'PRO 4' && daypart === 'Daypart II') {
            setTemp(initDasPro4DaypartII)
        }
        if (programa === 'PRO 4' && daypart === 'Daypart III') {
            setTemp(initDasPro4DaypartIII)
        }
        if (programa === 'PRO 4' && daypart === 'Daypart IV') {
            setTemp(initDasPro4DaypartIV)
        }
    }

    const addDas = async (e) => {
        e.preventDefault();
        if (!akun || !akun.id) {
            alert("Data akun tidak tersedia. Tidak bisa menyimpan.");
            console.error("Akun tidak valid:", akun);
            return;
        }
        try {
            const batch = writeBatch(db)

            temp.forEach((t) => {
                const dasListRef = collection(
                    db,
                    stringRef,
                    programa,
                    tanggal.format("DD-MM-YYYY"),
                    daypart,
                    "listAcara"
                )

                const uniqueId = uuidv4()
                const docRef = doc(dasListRef, uniqueId);
                batch.set(docRef, {
                    id: uniqueId,
                    namaAcara: t.namaAcara,
                    frame: t.frame,
                    keterangan: t.keterangan,
                    pukul: t.pukul,
                    isDone: false,
                    tanggal: tanggal.format("DD-MM-YYYY"),
                    daypart: daypart,
                    programa: programa,
                    // 🔹 info akun yang menyimpan
                    createdById: akun.id,
                    createdByName: akun.namaAkun,
                    createdByUsername: akun.username,
                    createdAt: dayjs().format("DD-MM-YYYY, HH:mm")
                })
            })
            await batch.commit();
            setOpenSaveDialog(false)
            alert("DAS berhasil disimpan ke Basis Data");
            setTemp([])
        } catch (error) {
            // console.log(error);
            setOpenSaveDialog(false)
            alert(`Gagal Menyimpan dikarenakan: ${error}`);
        }
    }

    const handleDelete = (das) => {
        setTemp((prev) => prev.filter(item => item.namaAcara !== das.namaAcara));
    };

    const handleAddChange = (e) => {
        setNewDas({...newDas, [e.target.name]: e.target.value});
    };

    const handleAddSave = () => {
        setTemp(prev => {
            const updated = [...prev, newDas];
            // Sort berdasarkan pukul (format "HH:MM")
            updated.sort((a, b) => {
                const [ah, am] = a.pukul.split(":").map(Number);
                const [bh, bm] = b.pukul.split(":").map(Number);
                return ah - bh || am - bm;
            });
            return updated;
        });
        setNewDas({pukul: "", namaAcara: "", keterangan: ""});
        setOpenAddDialog(false);
    };


    return (
        <Box
            sx={{
                p: 2,
                border: "1px solid grey",
                borderRadius: 1,
                bgcolor: '#FEFEFE',
            }}>
            <Typography variant="h5">Generate DAS</Typography>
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
                <Autocomplete
                    disablePortal
                    options={listdaypart}
                    sx={{width: 300}}
                    onChange={(event, value) => setDaypart(value)}
                    renderInput={(params) =>
                        <TextField {...params} label="Daypart" variant="outlined"/>}
                />
                <Button type="submit" variant="contained" size="large" onClick={generateDAS}>Generate</Button>
                <Button variant="outlined" size="large" onClick={() => setOpenAddDialog(true)}>+</Button>

            </form>

            <Table sx={{tableLayout: "fixed"}}>
                <TableHead>
                    <TableRow>
                        <TableCell sx={{width: "8%", fontWeight: "bold"}}>Pukul</TableCell>
                        <TableCell sx={{width: "27%", fontWeight: "bold"}}>Nama Acara</TableCell>
                        <TableCell sx={{width: "15%", fontWeight: "bold"}}>Frame</TableCell>
                        <TableCell sx={{width: "30%", fontWeight: "bold"}}>Keterangan</TableCell>
                        <TableCell sx={{width: "20%", fontWeight: "bold"}}>Aksi</TableCell>
                    </TableRow>
                </TableHead>
                <TableBody>
                    {
                        temp?.map((das) => (
                            <TableRow key={das.namaAcara}>
                                <TableCell sx={{
                                    whiteSpace: "nowrap",
                                    overflow: "hidden",
                                    textOverflow: "ellipsis"
                                }}>{das.pukul}</TableCell>
                                <TableCell
                                    sx={{whiteSpace: "pre-wrap", wordBreak: "break-word"}}>{das.namaAcara}</TableCell>
                                <TableCell
                                    sx={{whiteSpace: "pre-wrap", wordBreak: "break-word"}}>{das.frame}</TableCell>
                                <TableCell
                                    sx={{whiteSpace: "pre-wrap", wordBreak: "break-word"}}>{das.keterangan}</TableCell>
                                <TableCell>
                                    <Box sx={{display: "flex", gap: 1}}>
                                        <Button variant="contained" onClick={() => handleClickOpen(das)}>Edit</Button>
                                        <Button variant="outlined" color="error"
                                                onClick={() => handleDelete(das)}>Hapus</Button>
                                    </Box>
                                </TableCell>
                            </TableRow>
                        ))
                    }
                </TableBody>
            </Table>


            {temp.length > 0 && (
                <Box sx={{display: "flex", justifyContent: "flex-end", mt: 2}}>
                    <Button variant="contained" size="large" onClick={() => setOpenSaveDialog(true)}>
                        Simpan DAS
                    </Button>
                </Box>
            )}

            <Dialog open={openDialog} onClose={handleClose}>
                <DialogTitle>Edit Acara</DialogTitle>
                <DialogContent>
                    <TextField
                        autoFocus
                        margin="dense"
                        name="pukul"
                        label="Pukul"
                        placeholder="23:59"
                        value={selectedDAS.pukul}
                        onChange={handleChange}
                        fullWidth
                    />
                    <TextField
                        margin="dense"
                        name="namaAcara"
                        label="Nama Acara"
                        placeholder="Masukan Nama Acara"
                        value={selectedDAS.namaAcara}
                        onChange={handleChange}
                        fullWidth
                    />
                    <TextField
                        margin="dense"
                        name="frame"
                        label="Frame"
                        placeholder="Masukan Jenis Frame"
                        value={selectedDAS.frame}
                        onChange={handleChange}
                        fullWidth
                    />
                    <TextField
                        margin="dense"
                        name="keterangan"
                        label="Keterangan"
                        placeholder="Masukan Keterangan"
                        value={selectedDAS.keterangan}
                        onChange={handleChange}
                        fullWidth
                        multiline
                        minRows={3}
                    />
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleClose}>Batal</Button>
                    <Button onClick={handleSave} variant="contained">
                        Simpan
                    </Button>
                </DialogActions>
            </Dialog>

            <Dialog open={openAddDialog} onClose={() => setOpenAddDialog(false)}>
                <DialogTitle>Tambah DAS Sisipan</DialogTitle>
                <DialogContent>
                    <TextField
                        autoFocus
                        margin="dense"
                        name="pukul"
                        label="Pukul"
                        placeholder="23:59"
                        fullWidth
                        value={newDas.pukul}
                        onChange={handleAddChange}
                    />
                    <TextField
                        margin="dense"
                        name="namaAcara"
                        label="Nama Acara"
                        placeholder="Masukan Nama Acara"
                        value={newDas.namaAcara}
                        onChange={handleAddChange}
                        fullWidth
                    />
                    <TextField
                        margin="dense"
                        name="frame"
                        label="Frame"
                        placeholder="Masukan Jenis Frame"
                        value={newDas.frame}
                        onChange={handleAddChange}
                        fullWidth
                    />
                    <TextField
                        margin="dense"
                        name="keterangan"
                        label="Keterangan"
                        placeholder="Masukan Keterangan"
                        value={newDas.keterangan}
                        onChange={handleAddChange}
                        fullWidth
                        multiline
                        minRows={3}
                    />
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setOpenAddDialog(false)}>Batal</Button>
                    <Button onClick={handleAddSave} variant="contained">Simpan</Button>
                </DialogActions>
            </Dialog>

            <Dialog open={openSaveDialog} onClose={() => setOpenSaveDialog(false)}>
                <DialogTitle>Konfirmasi Tindakan</DialogTitle>
                <DialogContent>
                    <Typography>
                        Apakah Anda yakin untuk menyimpan Daftar Acara Siaran yang sudah disusun ke Basis Data?
                    </Typography>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setOpenSaveDialog(false)} color="error">BATAL</Button>
                    <Button onClick={addDas} color="primary">SIMPAN</Button>
                </DialogActions>
            </Dialog>

        </Box>
    );
}

export default GenerateDAS;