import React, { createContext, useState, useContext } from 'react';

const DataContext = createContext();

export function DataProvider({ children }) {
    const [dataLoaded, setDataLoaded] = useState(false);
    const [dataStats, setDataStats] = useState(null);
    const [previewData, setPreviewData] = useState([]);

    return (
        <DataContext.Provider
            value={{
                dataLoaded,
                setDataLoaded,
                dataStats,
                setDataStats,
                previewData,
                setPreviewData,
            }}
        >
            {children}
        </DataContext.Provider>
    );
}

export function useData() {
    return useContext(DataContext);
}

export default DataContext;
