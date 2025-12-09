import { Navbar as BootstrapNavbar, Container, Nav } from 'react-bootstrap';
import { Link } from 'react-router-dom';

function Navbar() {
    return (
        <BootstrapNavbar bg="light" expand="lg">
            <Container fluid className="mx-5">
                <BootstrapNavbar.Brand as={Link} to="/" className="d-flex align-items-center gap-2">
                    <img 
                        className="rounded" 
                        width="30" 
                        height="30" 
                        src="https://play-lh.googleusercontent.com/tixGgVipnsaKeGQzykJfgSEhUc_YYMSsr3gwBuPTpXb2F1BKPVzv5OxfCrpS8OAXXh8"
                        alt="WireGuard Logo"
                    />
                    <span>WireGuard UI</span>
                </BootstrapNavbar.Brand>
                <BootstrapNavbar.Toggle aria-controls="navbar-nav" />
                <BootstrapNavbar.Collapse id="navbar-nav">
                    <Nav className="mx-auto">
                        <Nav.Link as={Link} to="/servers">Сервера</Nav.Link>
                        <Nav.Link href="https://github.com/geekceo/wireguard-api" target="_blank" rel="noopener noreferrer">API</Nav.Link>
                    </Nav>
                </BootstrapNavbar.Collapse>
            </Container>
        </BootstrapNavbar>
    );
}

export default Navbar;
