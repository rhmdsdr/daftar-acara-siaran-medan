import React from "react";
import { Box, Typography } from '@mui/material';

const Footer = () => {
    return (
        <Box
            sx={{
                position: 'fixed',
                bottom: 0,
                left: 0,
                width: '100%',
                bgcolor: 'primary.main',
                color: 'white',
                textAlign: 'center',
                py: 2,
                zIndex: 1300, // pastikan tampil di atas elemen lain
            }}
        >
            <Typography variant="body2">
                {/*© {new Date().getFullYear()} Sistem aplikasi ini disusun oleh <strong>Rahmad Sadri</strong> dalam rangka <em>Aktualisasi Pelatihan Dasar CPNS RRI 2025</em>.*/}
                © Sistem aplikasi ini disusun oleh <strong>Rahmad Sadri</strong> dalam rangka <em>Aktualisasi Pelatihan Dasar CPNS RRI 2025</em>.
            </Typography>
        </Box>
    );
};

export default Footer;