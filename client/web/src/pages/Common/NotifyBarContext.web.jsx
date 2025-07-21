import React, { createContext, useContext, useState, useCallback } from 'react';
import { Box, Typography, IconButton, Fade } from '@mui/material';
import { Close, CheckCircle, Error, Warning, Info } from '@mui/icons-material';

const NotifyBarContext = createContext();

const typeStyles = {
  success: { icon: <CheckCircle fontSize="small" />, bgColor: '#e6f4ea', iconColor: '#2e7d32' },
  fail: { icon: <Error fontSize="small" />, bgColor: '#fdecea', iconColor: '#d32f2f' },
  warning: { icon: <Warning fontSize="small" />, bgColor: '#fff4e5', iconColor: '#ed6c02' },
  alert: { icon: <Info fontSize="small" />, bgColor: '#e3f2fd', iconColor: '#0288d1' },
};

export function NotifyBarProvider({ children }) {
  const [notifies, setNotifies] = useState([]);

  const addNotify = useCallback(({ message, type = 'success', duration = 2, onClose, countdownLabel }) => {
    const id = Date.now() + Math.random();

    const notify = {
      id,
      message,
      type,
      duration,
      countdown: duration,
      visible: true,
      onClose,
      countdownLabel,
    };

    setNotifies((prev) => [...prev, notify]);

    if (duration > 0) {
      let count = duration;
      const interval = setInterval(() => {
        count--;
        setNotifies((prev) =>
          prev.map((n) => (n.id === id ? { ...n, countdown: count } : n))
        );
        if (count <= 0) {
          clearInterval(interval);
          handleClose(id, true);
        }
      }, 1000);
    }
  }, []);

  const handleClose = useCallback((id, isAuto = false) => {
    setNotifies((prev) =>
      prev.map((n) => (n.id === id ? { ...n, visible: false } : n))
    );
    setTimeout(() => {
      setNotifies((prev) => {
        const closed = prev.find((n) => n.id === id);
        if (closed?.onClose && typeof closed.onClose === 'function') {
          closed.onClose(isAuto);
        }
        return prev.filter((n) => n.id !== id);
      });
    }, 300);
  }, []);

  return (
    <NotifyBarContext.Provider value={{ showNotifyBar: addNotify }}>
      {children}

      <Box
        sx={{
          position: 'fixed',
          top: 20,
          left: '50%',
          transform: 'translateX(-50%)',
          zIndex: 2000,
          display: 'flex',
          flexDirection: 'column',
          gap: 1,
          alignItems: 'center',
          pointerEvents: 'none',
        }}
      >
        {notifies.map(({ id, message, type, countdown, duration, visible, countdownLabel }) => {
          const { icon, bgColor, iconColor } = typeStyles[type] || typeStyles.success;

          return (
            <Fade in={visible} key={id}>
              <Box
                sx={{
                  bgcolor: bgColor,
                  color: 'text.primary',
                  px: 2,
                  py: 1,
                  borderRadius: 2,
                  boxShadow: 3,
                  display: 'flex',
                  alignItems: 'center',
                  whiteSpace: 'nowrap',
                  width: 'fit-content',
                  maxWidth: '90vw',
                  pointerEvents: 'auto',
                }}
              >
                <Box mr={1} color={iconColor} display="flex" alignItems="center">
                  {icon}
                </Box>
                <Typography sx={{ flex: 1 }}>{message}</Typography>
                <Box display="flex" alignItems="center" ml={5} gap={1}>
                  {duration > 0 && (
                    <Typography variant="caption" color="text.secondary">
                      {(countdownLabel || "Auto closing in")} {countdown}s
                    </Typography>
                  )}
                  <IconButton size="small" onClick={() => handleClose(id)}>
                    <Close fontSize="small" />
                  </IconButton>
                </Box>
              </Box>
            </Fade>
          );
        })}
      </Box>
    </NotifyBarContext.Provider>
  );
}

export const useNotifyBar = () => useContext(NotifyBarContext);
