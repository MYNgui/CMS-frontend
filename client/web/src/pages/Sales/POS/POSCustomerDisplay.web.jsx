import React, { useEffect, useState } from "react";
import { Box, Typography, Divider, Modal } from "@mui/material";
import { io } from "socket.io-client";

const socket = io(import.meta.env.VITE_CMS_BACKEND_URL, { transports: ["websocket"] });

const Row = ({ label, value, bold }) => (
  <Box display="flex" justifyContent="space-between" mb={1}>
    <Typography variant="h5" fontWeight={bold ? "bold" : "normal"}>{label}</Typography>
    <Typography variant="h5" fontWeight={bold ? "bold" : "normal"}>
      RM {Number(value || 0).toLocaleString("en-MY",{ minimumFractionDigits: 2 })}
    </Typography>
  </Box>
);

export default function POSCustomerDisplay() {
  const [display, setDisplay] = useState({ mode: "IDLE", data: null });

  useEffect(() => {
    socket.on("POS_DISPLAY_UPDATE", payload => setDisplay({ mode: "CART", data: payload }));
    socket.on("POS_DISPLAY_CLEAR", () => setDisplay({ mode: "IDLE", data: null }));
    socket.on("POS_DISPLAY_STATE", payload => setDisplay(payload));

    return () => {
      socket.off("POS_DISPLAY_UPDATE");
      socket.off("POS_DISPLAY_CLEAR");
      socket.off("POS_DISPLAY_STATE");
    };
  }, []);

  return (
    <Box minHeight="100vh" bgcolor="black" color="white" display="flex" flexDirection="column" px={4} py={2} boxSizing="border-box" overflow="hidden">
      <Typography variant="h3" align="center">CUSTOMER DISPLAY</Typography>

      {/* CART HEADER */}
      <Box display="flex" justifyContent="space-between" fontSize="1.8rem" fontWeight="bold" borderBottom="1px solid white" py={1} mt={1}>
        <Box flex={2}>Name</Box>
        <Box flex={1} textAlign="center">Qty</Box>
        <Box flex={1} textAlign="right">Price (RM)</Box>
      </Box>

      {/* CART ITEMS */}
      <Box flex={1} overflowY="auto" mt={1} pr={1}>
        {(display.data?.items ?? []).map((it, idx) => (
          <Box key={idx} display="flex" justifyContent="space-between" fontSize="1.6rem" mb={1}>
            <Box flex={2} sx={{ wordBreak: "break-word" }}>{it.itemName}</Box>
            <Box flex={1} textAlign="center">{it.quantity}</Box>
            <Box flex={1} textAlign="right">{(it.itemsubtotal ?? 0).toLocaleString("en-MY",{ minimumFractionDigits: 2 })}</Box>
          </Box>
        ))}
      </Box>

      <Divider sx={{ borderColor: "white", my: 1 }} />

      <Box fontSize="2rem">
        <Box display="flex" justifyContent="space-between">
          <strong>TOTAL</strong>
          <strong>RM {(display.data?.total ?? 0).toLocaleString("en-MY",{ minimumFractionDigits: 2 })}</strong>
        </Box>
      </Box>

      {/* CHECKOUT MODAL (CUSTOMER) */}
      <Modal
        open={display.mode === "CHECKOUT"}
        onClose={() => {}}
        disableEscapeKeyDown
        sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}
      >
        <Box sx={{
          bgcolor: 'black',
          color: 'white',
          p: 4,
          borderRadius: 2,
          minWidth: 400,
          maxWidth: 500,
          textAlign: 'center',
          boxShadow: 24
        }}>
          <Typography variant="h4" mb={2}>PAYMENT SUCCESS</Typography>

          <Box mb={2}>
            <Row label="TOTAL" value={display.data?.total} />
            <Row label="PAID" value={display.data?.paid} />
            <Divider sx={{ borderColor: "white", my: 1 }} />
            <Row label="CHANGE" value={display.data?.change} bold />
          </Box>

          <Typography variant="h6" mb={2}>THANK YOU 😊</Typography>
        </Box>
      </Modal>

      {/* IDLE SCREEN */}
      {display.mode === "IDLE" && !display.data && (
        <Box position="absolute" top={0} left={0} width="100%" height="100%" bgcolor="black" display="flex" justifyContent="center" alignItems="center">
          <Typography color="white" variant="h2">PLEASE WAIT</Typography>
        </Box>
      )}
    </Box>
  );
}
