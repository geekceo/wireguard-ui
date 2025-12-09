import { useState, useEffect } from 'react';
import { Button, Modal, Form, ListGroup, Toast, ToastContainer } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import 'bootstrap-icons/font/bootstrap-icons.css';

function Servers() {
    const [showModal, setShowModal] = useState(false);
    const [serverName, setServerName] = useState('');
    const [serverIP, setServerIP] = useState('');
    const [servers, setServers] = useState([]);
    const [showToast, setShowToast] = useState(false);
    const [toastMessage, setToastMessage] = useState('');
    const navigate = useNavigate();

    useEffect(() => {
        loadServers();
    }, []);

    const loadServers = () => {
        const existingServers = localStorage.getItem('servers');
        if (existingServers) {
            setServers(JSON.parse(existingServers));
        } else {
            setServers([]);
        }
    };

    const handleClose = () => {
        setShowModal(false);
        setServerName('');
        setServerIP('');
    };

    const handleShow = () => setShowModal(true);

    const handleAdd = () => {
        if (serverName && serverIP) {
            const newServer = {
                serverName: serverName,
                serverIP: serverIP
            };

            const existingServers = localStorage.getItem('servers');
            const serversList = existingServers ? JSON.parse(existingServers) : [];
            serversList.push(newServer);
            localStorage.setItem('servers', JSON.stringify(serversList));

            loadServers();
            handleClose();
        }
    };

    const handleServerClick = (server) => {
        const formattedIP = server.serverIP.replace(/\./g, '-');
        navigate(`/servers/${formattedIP}`, { state: { serverName: server.serverName, serverIP: server.serverIP } });
    };

    const handleDelete = (e, serverIP) => {
        e.stopPropagation();
        
        const existingServers = localStorage.getItem('servers');
        if (existingServers) {
            const serversList = JSON.parse(existingServers);
            const updatedServers = serversList.filter(server => server.serverIP !== serverIP);
            
            if (updatedServers.length === 0) {
                localStorage.removeItem('servers');
            } else {
                localStorage.setItem('servers', JSON.stringify(updatedServers));
            }
            
            loadServers();
        }
    };

    const handleExport = () => {
        const existingServers = localStorage.getItem('servers');
        
        if (!existingServers) {
            setToastMessage('Конфигурации серверов не найдено');
            setShowToast(true);
            return;
        }

        const dataStr = JSON.stringify(JSON.parse(existingServers), null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        const url = URL.createObjectURL(dataBlob);
        const link = document.createElement('a');
        link.href = url;
        link.download = 'servers-config.json';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    };

    const handleImport = () => {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = '.json';
        input.onchange = (e) => {
            const file = e.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = (event) => {
                    try {
                        const importedData = JSON.parse(event.target.result);
                        
                        if (!Array.isArray(importedData)) {
                            setToastMessage('Неверный формат файла');
                            setShowToast(true);
                            return;
                        }

                        const existingServers = localStorage.getItem('servers');
                        const serversList = existingServers ? JSON.parse(existingServers) : [];
                        const mergedServers = [...serversList, ...importedData];
                        
                        localStorage.setItem('servers', JSON.stringify(mergedServers));
                        loadServers();
                        
                        setToastMessage('Серверы успешно импортированы');
                        setShowToast(true);
                    } catch (err) {
                        setToastMessage('Ошибка чтения файла');
                        setShowToast(true);
                    }
                };
                reader.readAsText(file);
            }
        };
        input.click();
    };

    return (
        <div className="d-flex flex-column gap-3">
            <div className="d-flex justify-content-between align-items-center">
                <h3>Сервера</h3>
                <div className="d-flex gap-2">
                    <Button 
                        variant="success" 
                        onClick={handleImport}
                    >
                        Импорт серверов ↓
                    </Button>
                    <Button 
                        variant="warning" 
                        onClick={handleExport}
                    >
                        Экспорт серверов ↑
                    </Button>
                    <Button 
                        variant="primary" 
                        onClick={handleShow}
                        style={{ backgroundColor: '#88c0d0', borderColor: '#88c0d0' }}
                    >
                        Добавить сервер +
                    </Button>
                </div>
            </div>

            {servers.length > 0 && (
                <div>
                    {servers.map((server, index) => (
                        <ListGroup key={index} className="mb-4">
                            <ListGroup.Item
                                style={{ 
                                    borderColor: '#88c0d0'
                                }}
                                className="d-flex justify-content-between align-items-center"
                            >
                                <div 
                                    onClick={() => handleServerClick(server)}
                                    style={{ cursor: 'pointer', flex: 1 }}
                                >
                                    <h5 className="mb-1 text-black">{server.serverName}</h5>
                                    <p className="mb-0 text-secondary">{server.serverIP}</p>
                                </div>
                                <Button
                                    variant="danger"
                                    size="sm"
                                    onClick={(e) => handleDelete(e, server.serverIP)}
                                    className="ms-3"
                                >
                                    <i className="bi bi-trash"></i>
                                </Button>
                            </ListGroup.Item>
                        </ListGroup>
                    ))}
                </div>
            )}

            <Modal show={showModal} onHide={handleClose}>
                <Modal.Header closeButton>
                    <Modal.Title>Добавить сервер</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <Form>
                        <Form.Group className="mb-3">
                            <Form.Label>Название сервера</Form.Label>
                            <Form.Control
                                type="text"
                                placeholder="Введите название сервера"
                                value={serverName}
                                onChange={(e) => setServerName(e.target.value)}
                                required
                            />
                        </Form.Group>
                        <Form.Group className="mb-3">
                            <Form.Label>IP сервера</Form.Label>
                            <Form.Control
                                type="text"
                                placeholder="Введите IP сервера"
                                value={serverIP}
                                onChange={(e) => setServerIP(e.target.value)}
                                required
                            />
                        </Form.Group>
                    </Form>
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" onClick={handleClose}>
                        Отмена
                    </Button>
                    <Button 
                        variant="primary" 
                        onClick={handleAdd}
                        disabled={!serverName || !serverIP}
                        style={{ backgroundColor: '#88c0d0', borderColor: '#88c0d0' }}
                    >
                        Добавить
                    </Button>
                </Modal.Footer>
            </Modal>

            <ToastContainer position="bottom-center" className="p-3">
                <Toast 
                    show={showToast} 
                    onClose={() => setShowToast(false)} 
                    delay={3000} 
                    autohide
                    bg={toastMessage.includes('успешно') ? 'success' : 'danger'}
                >
                    <Toast.Body className="text-white">{toastMessage}</Toast.Body>
                </Toast>
            </ToastContainer>
        </div>
    );

}

export default Servers;