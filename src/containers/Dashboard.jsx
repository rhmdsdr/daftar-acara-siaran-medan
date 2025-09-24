import React from "react";
import { useLocation, useNavigate } from "react-router-dom";
import NavBar from "../components/NavBar";
import SearchDAS from "../components/SearchDAS";
import GenerateDAS from "../components/GenerateDAS";
import {Box, Grid} from "@mui/material";
import ViewDAS from "../components/ViewDAS";

export default function Dashboard() {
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

    if (akun.tipeAkun === "Perencana") {
        return (
            <>
                <NavBar akun={akun} onLogout={handleLogout} />
                <Box sx={{ display: "flex", justifyContent: "space-between", gap: 1, m: 1, flexGrow: 1}}>
                    <Grid container spacing={1}>
                        <Grid size={{ xs: 12, sm: 12, md: 12, lg: 5}}>
                            <SearchDAS akun={akun} />
                        </Grid>
                        <Grid size={{ xs: 12, sm: 12, md: 12, lg: 7}}>
                            <GenerateDAS akun={akun} />
                        </Grid>
                    </Grid>
                </Box>
            </>
        )
    } else {
        return (
            <>
                <NavBar akun={akun} onLogout={handleLogout} />
                <ViewDAS akun={akun} programa={akun.tipeAkun} />
            </>
        )
    }
}