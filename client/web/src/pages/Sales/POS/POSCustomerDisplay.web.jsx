import React, { useEffect, useState, useMemo } from "react";
import {
  Box,
  Typography,
  Dialog,
  DialogContent
} from "@mui/material";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import { io } from "socket.io-client";

const socket = io(import.meta.env.VITE_CMS_BACKEND_URL, {
  transports: ["websocket"]
});

/* =========================
   COLORS
========================= */
const DARK_BLUE = "#0D1B2A";
const LIGHT_BLUE = "#415A77";
const SUCCESS_GREEN = "#2ECC71";

export default function POSCustomerDisplay() {
  const [display, setDisplay] = useState({
    mode: "IDLE",
    data: null
  });

  /* =========================
     SOCKET
  ========================= */
  useEffect(() => {
    socket.on("POS_DISPLAY_UPDATE", payload =>
      setDisplay({ mode: "CART", data: payload })
    );

    socket.on("POS_DISPLAY_STATE", payload =>
      setDisplay(payload)
    );

    socket.on("POS_DISPLAY_CLEAR", () =>
      setDisplay({ mode: "IDLE", data: null })
    );

    return () => {
      socket.off("POS_DISPLAY_UPDATE");
      socket.off("POS_DISPLAY_STATE");
      socket.off("POS_DISPLAY_CLEAR");
    };
  }, []);

  /* =========================
     DATA
  ========================= */
  const items = display.data?.items ?? [];
  const total = display.data?.total ?? 0;
  const paid = display.data?.paid ?? 0;
  const change = display.data?.change ?? 0;
  const cashier = display.data?.cashierName ?? "";

  const now = useMemo(() => new Date(), [display.mode]);
  const dateStr = now.toLocaleDateString("en-GB");
  const timeStr = now.toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit"
  });

  return (
    <Box height="100vh" display="flex" bgcolor={DARK_BLUE}>

      {/* ================= LEFT PANEL ================= */}
      <Box
        flex={1}
        sx={{
          backgroundImage: `url("/pos-promo.jpg")`,
          backgroundSize: "cover",
          backgroundPosition: "center"
        }}
      />

      {/* ================= RIGHT PANEL ================= */}
      <Box
        flex={1}
        display="flex"
        flexDirection="column"
        bgcolor="white"
        color="black"
      >

        {/* ---------- HEADER ---------- */}
        <Box px={4} py={3}>
          <Typography fontSize="1.4rem" fontWeight="bold">
            Date: {dateStr}
          </Typography>
          <Typography fontSize="1.4rem" fontWeight="bold">
            Time: {timeStr}
          </Typography>
          <Typography fontSize="1.4rem" fontWeight="bold">
            Cashier: {cashier || "-"}
          </Typography>
          <Box mt={2} sx={{ borderBottom: "3px dotted #999" }} />
        </Box>

        {/* ---------- ITEM LIST ---------- */}
        <Box flex={1} px={4} py={3} overflow="auto">
          {display.mode === "IDLE" && (
            <Box
              height="100%"
              display="flex"
              justifyContent="center"
              alignItems="center"
            >
              <Typography fontSize="2.2rem" fontWeight="bold" color="gray">
                PLEASE WAIT
              </Typography>
            </Box>
          )}

          {display.mode !== "IDLE" &&
            items.map((it, idx) => (
              <Box key={idx} mb={2} display="flex" alignItems="center">
                <Box width={70}>
                  <Typography fontSize="1.4rem" fontWeight="bold">
                    {it.quantity} ×
                  </Typography>
                </Box>

                <Box flex={1}>
                  <Typography fontSize="1.4rem" fontWeight="bold" noWrap>
                    {it.itemName}
                  </Typography>
                </Box>

                <Box width={200} textAlign="right">
                  <Typography fontSize="1.4rem" fontWeight="bold">
                    RM {Number(it.itemsubtotal).toFixed(2)}
                  </Typography>
                </Box>
              </Box>
            ))}
        </Box>

        {/* ---------- FOOTER TOTAL ---------- */}
        <Box
          px={4}
          py={3}
          bgcolor={LIGHT_BLUE}
          color="white"
          display="flex"
          justifyContent="space-between"
          alignItems="center"
        >
          <Typography fontSize="2rem" fontWeight="bold">
            TOTAL
          </Typography>
          <Typography fontSize="2.4rem" fontWeight="bold">
            RM {total.toFixed(2)}
          </Typography>
        </Box>

        {/* ================= BEAUTIFUL PAYMENT SUCCESS DIALOG ================= */}
        <Dialog
          open={display.mode === "CHECKOUT"}
          fullWidth
          maxWidth="sm"
          disableEscapeKeyDown
          onClose={() => {}}
          PaperProps={{
            sx: {
              borderRadius: 4,
              px: 4,
              py: 5,
              textAlign: "center"
            }
          }}
        >
          <DialogContent>

            {/* ICON */}
            <CheckCircleIcon
              sx={{
                fontSize: "5rem",
                color: SUCCESS_GREEN,
                mb: 2
              }}
            />

            {/* TITLE */}
            <Typography
              fontSize="3rem"
              fontWeight="bold"
              letterSpacing={1}
              mb={3}
            >
              PAYMENT SUCCESS
            </Typography>

            {/* BIG TOTAL */}
            <Typography
              fontSize="3.5rem"
              fontWeight="bold"
              color={DARK_BLUE}
            >
              RM {total.toFixed(2)}
            </Typography>
            <Typography fontSize="1.4rem" color="gray" mb={4}>
              Total Amount
            </Typography>

            {/* DETAILS */}
            <Box mb={4}>
              <Box display="flex" justifyContent="space-between" mb={2}>
                <Typography fontSize="1.6rem">Paid</Typography>
                <Typography fontSize="1.6rem">
                  RM {paid.toFixed(2)}
                </Typography>
              </Box>

              <Box
                display="flex"
                justifyContent="space-between"
                pt={2}
                sx={{ borderTop: "2px dashed #ccc" }}
              >
                <Typography fontSize="1.8rem" fontWeight="bold">
                  Change
                </Typography>
                <Typography fontSize="1.8rem" fontWeight="bold">
                  RM {change.toFixed(2)}
                </Typography>
              </Box>
            </Box>

            {/* FOOTER MESSAGE */}
            <Typography
              fontSize="1.8rem"
              fontWeight="bold"
              color={LIGHT_BLUE}
            >
              Thank you for your purchase ❤️
            </Typography>

            <Typography fontSize="1.3rem" color="gray" mt={1}>
              Please wait for staff
            </Typography>

          </DialogContent>
        </Dialog>

      </Box>
    </Box>
  );
}
