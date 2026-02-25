import React, { useState } from 'react';
import { Box } from '@mui/material';
import RFQMainPage from './RFQMainPage.web';
import RFQDetailsPage from './RFQDetailsPage.web';
import RFQFormPage from './RFQFormPage.web';
import { useNotifyBar } from '../Common/NotifyBarContext.web';

function RFQBasePage() {
  const [currentPage, setCurrentPage] = useState('main');
  const [previousPage, setPreviousPage] = useState('main');
  const [selectedRFQFromMain, setSelectedRFQFromMain] = useState(null);

  const { showNotifyBar } = useNotifyBar();

  const handlePageChange = (page, data, previous) => {
    setCurrentPage(page);
    setSelectedRFQFromMain(data || null);
    if (previous) setPreviousPage(previous);
  };

  const pages = {
    main: <RFQMainPage goTo={handlePageChange} />,
    detail: (
      <RFQDetailsPage
        goTo={handlePageChange}
        selectedRFQFromMain={selectedRFQFromMain}
      />
    ),
    form: (
      <RFQFormPage
        rfq={selectedRFQFromMain}
        previousPage={previousPage}
        onSuccess={(action) => {
          handlePageChange('detail', selectedRFQFromMain);
          showNotifyBar({
            message: action === 'C'
              ? 'RFQ created successfully.'
              : 'RFQ updated successfully.',
            type: 'success',
            duration: 5,
          });
        }}
        onClose={handlePageChange}
      />
    ),
  };

  return <Box height="100%">{pages[currentPage]}</Box>;
}

export default RFQBasePage;
