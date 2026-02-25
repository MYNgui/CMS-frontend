import React, { useState } from 'react';
import { Box } from '@mui/material';
import SalesQuotationMainPage from './SalesQuotationMainPage.web';
import SalesQuotationDetailsPage from './SalesQuotationDetailsPage.web';
import SalesQuotationFormPage from './SalesQuotationFormPage.web';
import { useNotifyBar } from '../Common/NotifyBarContext.web';

function SalesQuotationBasePage() {
  const [currentPage, setCurrentPage] = useState('main');
  const [previousPage, setPreviousPage] = useState('main');
  const [selectedSQ, setSelectedSQ] = useState(null);
  const { showNotifyBar } = useNotifyBar();

  const goTo = (page, data, previous) => {
    setCurrentPage(page);
    setSelectedSQ(data || null);
    if (previous) setPreviousPage(previous);
  };

  const pages = {
    main: <SalesQuotationMainPage goTo={goTo} />,
    detail: (
      <SalesQuotationDetailsPage
        goTo={goTo}
        selectedSQ={selectedSQ}
      />
    ),
    form: (
      <SalesQuotationFormPage
        sq={selectedSQ}
        previousPage={previousPage}
        onClose={goTo}
        onSuccess={(action) => {
          goTo('detail', selectedSQ);
          showNotifyBar({
            message:
              action === 'C'
                ? 'Sales Quotation created successfully'
                : 'Sales Quotation updated successfully',
            type: 'success',
          });
        }}
      />
    ),
  };

  return <Box height="100%">{pages[currentPage]}</Box>;
}

export default SalesQuotationBasePage;
