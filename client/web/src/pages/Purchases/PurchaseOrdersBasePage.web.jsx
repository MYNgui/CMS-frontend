import React, { useState } from 'react';
import { useEffect } from 'react';
import PurchaseOrdersFormPage from './PurchaseOrdersFormPage.web';
import PurchaseOrdersMainPage from './PurchaseOrdersMainPage.web';
import PurchaseOrdersDetailsPage from './PurchaseOrdersDetailsPage.web';
import { useNotifyBar } from '../Common/NotifyBarContext.web';
import { Box } from '@mui/material';

function PurchaseOrdersBasePage() {

    const [previousPage, setPreviousPage] = useState('main');
    const [selectedItemFromMain, setSelectedItemFromMain] = useState(null);

    const { showNotifyBar } = useNotifyBar();

    const handlePageChange = async (pagename, data, previous) => {
        setCurrentPage(pagename);

        if(data) {
            setSelectedItemFromMain(data);
        }
        else {
            setSelectedItemFromMain(null);
        }

        if(previous) {
            setPreviousPage(previous);
        }
    };

    const pages = {
        main: 
            <PurchaseOrdersMainPage
                goTo={handlePageChange}
            />,
        detail: 
            <PurchaseOrdersDetailsPage
                goTo={handlePageChange}
                selectedItemFromMain={selectedItemFromMain}
                setSelectedItemFromMain={setSelectedItemFromMain}
            />,
        form: 
            <PurchaseOrdersFormPage
                order={selectedItemFromMain}
                previousPage={previousPage}
                onSuccess={async (action, values) => {
                    await handlePageChange('main', values);

                    if (action === 'C') {
                        showNotifyBar({ message: "Purchase Order created successfully.", type: 'success', duration: 5 });
                    }
                }}
                onClose={handlePageChange}
            />,
    }

    const [currentPage, setCurrentPage] = useState('main');

    useEffect(() => {
    }, []);
    
    return (
        <Box height="100%">
            {pages[currentPage]}
        </Box>
    );
}

export default PurchaseOrdersBasePage;
