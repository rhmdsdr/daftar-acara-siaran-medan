import React, {useEffect, useMemo, useState} from "react";
import {
    Accordion,
    AccordionSummary,
    AccordionDetails,
    Typography,
    Grid,
    CircularProgress, Container, Box, TableCell, Table, TableBody, TableRow, TableHead,
} from "@mui/material";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import {collectionGroup, query, where, getDocs} from "firebase/firestore";
import {db} from "../config/firebase";
import dayjs from "dayjs";
import "dayjs/locale/id"
import NavBar from "../components/NavBar";

export default function HomePage() {
    const [das, setDas] = useState([]);
    const [loading, setLoading] = useState(false);

    const programas = ["PRO 1", "PRO 2", "PRO 4"];
    let akun = "";
    const today = useMemo(() => dayjs(), []);


    // Ambil data setiap kali programa atau tanggal berubah
    useEffect(() => {
        const getAllAcara = async () => {
            setLoading(true);
            try {
                const q = query(
                    collectionGroup(db, "listAcara"),
                    where("tanggal", "==", today.format("DD-MM-YYYY")),
                );

                const snap = await getDocs(q);
                const result = snap.docs.map((doc) => ({
                    ...doc.data(),
                    id: doc.id,
                }));

                setDas(result);
            } catch (error) {
                console.error(error);
            } finally {
                setLoading(false);
            }
        };

        getAllAcara();
    }, [today]);

    // Grouping: programa → daypart
    const groupedByPrograma = das.reduce((acc, acara) => {
        const progKey = acara.programa;
        if (!acc[progKey]) acc[progKey] = {};

        const daypartKey = acara.daypart;
        if (!acc[progKey][daypartKey]) acc[progKey][daypartKey] = [];

        acc[progKey][daypartKey].push(acara);
        return acc;
    }, {});

// Urutkan setiap array acara berdasarkan pukul (paling awal → paling akhir)
    Object.keys(groupedByPrograma).forEach(progKey => {
        Object.keys(groupedByPrograma[progKey]).forEach(daypartKey => {
            groupedByPrograma[progKey][daypartKey].sort((a, b) => {
                // Jika format "HH:mm", string compare sudah cukup
                return a.pukul.localeCompare(b.pukul);

                // Atau jika mau lebih aman:
                // const [ah, am] = a.pukul.split(':').map(Number);
                // const [bh, bm] = b.pukul.split(':').map(Number);
                // return ah * 60 + am - (bh * 60 + bm);
            });
        });
    });


    if (loading) {
        return <CircularProgress/>;
    }

    return (
        <>
            <NavBar akun={akun}/>
            <Container
                maxWidth={false}
                sx={{
                    // minHeight: "100vh",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "flex-start", // mulai dari atas
                    alignItems: "center",         // tetap center horizontal
                    // bgcolor: "#EEEEFF",
                }}
            >
                {/* Bungkus judul & tanggal dalam Box agar tetap align-left */}
                <Box sx={{ width: "100%", maxWidth: 1200, my: 3 }}>
                    <Typography variant="h4">Daftar Acara Siaran</Typography>
                    <Typography variant="h6">
                        {dayjs(today).locale("id").format("dddd, D MMMM YYYY")}
                    </Typography>
                </Box>

                {/* Grid container dibatasi lebar & center */}
                <Grid
                    container
                    spacing={2}
                    alignItems= "flex-start"
                    sx={{
                        width: "100%",
                        maxWidth: 1200,
                        flexWrap: "wrap",
                    }}
                >
                    {programas.map((pro, index) => (
                        <Grid
                            key={index}
                            size={{
                                xs:12,
                                sm:12,
                                md:4}}
                            sx={{
                                border: "1px solid #ccc",
                                borderRadius: 2,
                                p: 2,
                                bgcolor: "#FEFEFE",
                                // flex: 1,
                                display: "flex",
                                flexDirection: "column",
                                alignItems: "center",
                                // justifyContent: "stretch",
                                boxShadow: 2,
                            }}
                        >
                            {/* Ganti teks nama PRO dengan logo */}
                            <Box
                                component="img"
                                src={`/assets/${pro}.svg`} // sesuaikan path logo
                                alt={pro}

                                maxWidth={true}
                                sx={{
                                    maxWidth: "100%",
                                    height: "auto",
                                    mb: 1,
                                }}
                            />

                            {groupedByPrograma[pro] ? (
                                Object.keys(groupedByPrograma[pro]).map((daypart) => (
                                    <Accordion key={daypart} sx={{ width: "100%" }}>
                                        <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                                            <Typography>{daypart}</Typography>
                                        </AccordionSummary>
                                        <AccordionDetails>
                                            <Table size="small">
                                                <TableHead>
                                                    <TableRow>
                                                        <TableCell>Pukul</TableCell>
                                                        <TableCell>Nama Acara</TableCell>
                                                    </TableRow>
                                                </TableHead>
                                                <TableBody>
                                                    {groupedByPrograma[pro][daypart].map((acara) => (
                                                        <TableRow key={acara.id}>
                                                            <TableCell sx={{ width: 5 }}>
                                                                {acara.pukul}
                                                            </TableCell>
                                                            <TableCell
                                                                sx={{
                                                                    whiteSpace: "normal",
                                                                    wordBreak: "break-word",
                                                                    width: "100px"
                                                                }}
                                                            >
                                                                {acara.namaAcara}
                                                            </TableCell>
                                                        </TableRow>
                                                    ))}
                                                </TableBody>
                                            </Table>
                                        </AccordionDetails>
                                    </Accordion>
                                ))
                            ) : (
                                <Typography variant="body2" color="textSecondary" sx={{ mt: 1 }}>
                                    Belum Ada Daftar Acara Siaran
                                </Typography>
                            )}
                        </Grid>
                    ))}
                </Grid>
            </Container>
        </>
    );
}