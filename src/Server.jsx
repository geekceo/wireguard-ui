import { useParams, useLocation } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { ListGroup, Form, Toast, ToastContainer, Button } from 'react-bootstrap';
import './Server.css';

function ClientItem({ clientName, serverIP, onNotification }) {
    const [status, setStatus] = useState(false);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchClientStatus();
    }, []);

    const fetchClientStatus = async () => {
        try {
            setLoading(true);
            const response = await fetch(`http://${serverIP}/api/v2/clients/${clientName}`);
            
            if (!response.ok) {
                throw new Error('Ошибка загрузки статуса клиента');
            }
            
            const data = await response.json();
            setStatus(data.status);
        } catch (err) {
            console.error('Ошибка загрузки статуса:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleToggle = async () => {
        const newStatus = !status;
        const endpoint = status ? 'off' : 'on';
        
        try {
            const response = await fetch(`http://${serverIP}/api/v2/clients/${endpoint}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    client_name: clientName
                })
            });
            
            if (!response.ok) {
                throw new Error('Ошибка изменения статуса');
            }
            
            setStatus(newStatus);
            const statusText = newStatus ? 'включен' : 'отключен';
            onNotification(`Клиент ${clientName} был ${statusText}`);
        } catch (err) {
            console.error('Ошибка изменения статуса:', err);
            onNotification(`Ошибка: не удалось изменить статус клиента ${clientName}`);
        }
    };

    return (
        <ListGroup className="mb-4">
            <ListGroup.Item
                style={{ 
                    borderColor: '#88c0d0'
                }}
                className="d-flex justify-content-between align-items-center"
            >
                <h5 className="mb-0 text-black">{clientName}</h5>
                {!loading && (
                    <Form.Check 
                        type="switch"
                        id={`switch-${clientName}`}
                        checked={status}
                        onChange={handleToggle}
                    />
                )}
            </ListGroup.Item>
        </ListGroup>
    );
}

function Server() {
    const { serverIP } = useParams();
    const location = useLocation();
    const [serverName, setServerName] = useState('');
    const [actualIP, setActualIP] = useState('');
    const [clients, setClients] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [showToast, setShowToast] = useState(false);
    const [toastMessage, setToastMessage] = useState('');
    const [searchQuery, setSearchQuery] = useState('');
    const [displayCount, setDisplayCount] = useState(15);

    useEffect(() => {
        setDisplayCount(15);
    }, [searchQuery]);

    useEffect(() => {
        const ip = serverIP.replace(/-/g, '.');
        setActualIP(ip);

        if (location.state?.serverName) {
            setServerName(location.state.serverName);
        } else {
            // Если данные не переданы через state, загружаем из localStorage
            const servers = localStorage.getItem('servers');
            if (servers) {
                const serversList = JSON.parse(servers);
                const server = serversList.find(s => s.serverIP === ip);
                if (server) {
                    setServerName(server.serverName);
                }
            }
        }

        // Загружаем список клиентов
        fetchClients(ip);
    }, [serverIP, location.state]);

    const fetchClients = async (ip) => {
        try {
            setLoading(true);
            setError(null);
            const response = await fetch(`http://${ip}/api/v2/clients`);
            
            if (!response.ok) {
                throw new Error('Ошибка загрузки клиентов');
            }
            
            const data = await response.json();
            setClients(data);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleNotification = (message) => {
        setToastMessage(message);
        setShowToast(true);
    };

    const filteredClients = clients.filter(client => 
        client.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const displayedClients = filteredClients.slice(0, displayCount);
    const hasMore = displayCount < filteredClients.length;

    const loadMore = () => {
        setDisplayCount(prev => prev + 15);
    };

    return (
        <div className="d-flex flex-column gap-3">
            <h3>Сервер: {serverName || actualIP}</h3>
            <p>IP адрес: {actualIP}</p>

            <h4>Клиенты</h4>
            
            {loading && <p>Загрузка...</p>}
            {error && <p className="text-danger">Ошибка: {error}</p>}
            
            {!loading && !error && clients.length > 0 && (
                <>
                    <Form.Control
                        type="text"
                        placeholder="Поиск клиента по имени..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="mb-3"
                    />
                    <div>
                        {displayedClients.length > 0 ? (
                            <>
                                {displayedClients.map((client) => (
                                    <ClientItem 
                                        key={client} 
                                        clientName={client} 
                                        serverIP={actualIP}
                                        onNotification={handleNotification}
                                    />
                                ))}
                                {hasMore && (
                                    <div className="text-center mt-3">
                                        <Button 
                                            variant="outline-primary" 
                                            onClick={loadMore}
                                        >
                                            Загрузить еще
                                        </Button>
                                    </div>
                                )}
                            </>
                        ) : (
                            <p>Клиенты не найдены</p>
                        )}
                    </div>
                </>
            )}
            
            {!loading && !error && clients.length === 0 && (
                <p>Нет клиентов</p>
            )}

            <ToastContainer position="bottom-center" className="p-3">
                <Toast 
                    show={showToast} 
                    onClose={() => setShowToast(false)} 
                    delay={3000} 
                    autohide
                    bg="info"
                >
                    <Toast.Body className="text-white">{toastMessage}</Toast.Body>
                </Toast>
            </ToastContainer>
        </div>
    );
}

export default Server;
