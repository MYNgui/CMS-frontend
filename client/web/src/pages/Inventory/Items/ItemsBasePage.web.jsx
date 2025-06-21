import React, { useState } from 'react';
import { useEffect } from 'react';
import ItemsFormPage from './ItemsFormPage.web';
import ItemsMainPage from './ItemsMainPage.web';
import ItemsDetailsPage from './ItemsDetailsPage.web';
import { useNotifyBar } from '../../Common/NotifyBarContext.web';
import { Box } from '@mui/material';

function ItemsBasePage() {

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
            <ItemsMainPage
                goTo={handlePageChange}
            />,
        detail: 
            <ItemsDetailsPage
                goTo={handlePageChange}
                selectedItemFromMain={selectedItemFromMain}
                setSelectedItemFromMain={setSelectedItemFromMain}
            />,
        form: 
            <ItemsFormPage
                item={selectedItemFromMain}
                previousPage={previousPage}
                onSuccess={async (action, values) => {
                    await handlePageChange('detail', values);

                    if (action === 'C') {
                        showNotifyBar({ message: "Item added successfully.", type: 'success', duration: 5 });
                    } else if (action === 'U') {
                        showNotifyBar({ message: "Item updated successfully.", type: 'success', duration: 5 });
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

export default ItemsBasePage;
