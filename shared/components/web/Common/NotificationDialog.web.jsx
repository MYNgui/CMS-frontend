import React, { useEffect, useState, forwardRef, useImperativeHandle } from 'react';
import ReactDOM from 'react-dom';
import { Error as ErrorIcon, CheckCircle as CheckCircleIcon, Warning as WarningIcon, Info as InfoIcon } from '@mui/icons-material';
import '../../../css/web/Common/NotificationDialog.web.styles.css';

const Dialog = forwardRef((props, ref, type) => {
  const [isOpen, setIsOpen] = useState(false);
  const [dialogContent, setDialogContent] = useState("");
  const [dialogButtons, setDialogButtons] = useState([]);
  const [dialogType, setDialogType] = useState("info"); // info, success, error, warning

  // Expose functions to parent using useImperativeHandle
  useImperativeHandle(ref, () => ({
    open(content, buttons = [], type = "info") {
      setDialogContent(content);
      setDialogButtons(buttons);
      setDialogType(type);
      setIsOpen(true);
    },
    close() {
      setIsOpen(false);
    },
  }));

  useEffect(() => {
    setDialogType(type);
  }, [type]);

  const renderIcon = () => {
    switch (dialogType) {
      case "error":
        return <ErrorIcon style={{ fontSize: 40, color: "#f44336" }} />;
      case "success":
        return <CheckCircleIcon style={{ fontSize: 40, color: "#4caf50" }} />;
      case "warning":
        return <WarningIcon style={{ fontSize: 40, color: "#ff9800" }} />;
      case "info":
      default:
        return <InfoIcon style={{ fontSize: 40, color: "#2196f3" }} />;
    }
  };

  if (!isOpen) return null;

  return ReactDOM.createPortal(
    <div className="dialog-overlay">
      <div className="dialog-popup">
        <div className="dialog-box">
          <div className="dialog-content">
            <div>{renderIcon()}</div>
            <p>{dialogContent}</p>
          </div>
          <div className="dialog-buttons">
            {dialogButtons.map((button, index) => (
              <button
                key={index}
                className={`dialog-button ${button.className || ""}`}
                onClick={() => {
                  if (button.onClick) button.onClick();
                  if (!button.keepOpen) setIsOpen(false);
                }}
              >
                {button.icon && React.createElement(button.icon, { style: { marginRight: '8px' } })}
                {button.text}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>,
    document.getElementById("root")
  );
});

export default Dialog;
