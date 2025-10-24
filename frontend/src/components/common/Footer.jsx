// frontend/src/components/common/Footer.jsx
import React from 'react';
import { Container, Row, Col, Nav } from 'react-bootstrap';
import './Footer.css';

const Footer = () => {
  return (
    <footer className="main-footer">
      <Container>
        <Row>
          <Col md={4} className="footer-about">
            <h4>SmartMatch</h4>
            <p>
              Connecting talented professionals with their dream jobs through intelligent matching technology.
            </p>
            <div className="social-links">
              <a href="#" className="social-link"><i className="bi bi-facebook"></i></a>
              <a href="#" className="social-link"><i className="bi bi-twitter"></i></a>
              <a href="#" className="social-link"><i className="bi bi-linkedin"></i></a>
              <a href="#" className="social-link"><i className="bi bi-instagram"></i></a>
            </div>
          </Col>
          
          <Col md={2} className="footer-links">
            <h5>For Job Seekers</h5>
            <Nav className="flex-column">
              <Nav.Link href="/jobs">Browse Jobs</Nav.Link>
              <Nav.Link href="/resources">Career Resources</Nav.Link>
              <Nav.Link href="/resume-tips">Resume Tips</Nav.Link>
              <Nav.Link href="/salary-guide">Salary Guide</Nav.Link>
            </Nav>
          </Col>
          
          <Col md={2} className="footer-links">
            <h5>For Employers</h5>
            <Nav className="flex-column">
              <Nav.Link href="/employers">Post a Job</Nav.Link>
              <Nav.Link href="/pricing">Pricing</Nav.Link>
              <Nav.Link href="/talent-search">Talent Search</Nav.Link>
              <Nav.Link href="/employer-resources">Resources</Nav.Link>
            </Nav>
          </Col>
          
          <Col md={2} className="footer-links">
            <h5>Company</h5>
            <Nav className="flex-column">
              <Nav.Link href="/about">About Us</Nav.Link>
              <Nav.Link href="/contact">Contact</Nav.Link>
              <Nav.Link href="/careers">Careers</Nav.Link>
              <Nav.Link href="/blog">Blog</Nav.Link>
            </Nav>
          </Col>
          
          <Col md={2} className="footer-links">
            <h5>Support</h5>
            <Nav className="flex-column">
              <Nav.Link href="/help">Help Center</Nav.Link>
              <Nav.Link href="/privacy">Privacy Policy</Nav.Link>
              <Nav.Link href="/terms">Terms of Service</Nav.Link>
              <Nav.Link href="/cookies">Cookie Policy</Nav.Link>
            </Nav>
          </Col>
        </Row>
        
        <Row className="footer-bottom">
          <Col className="text-center">
            <p>&copy; {new Date().getFullYear()} SmartMatch. All rights reserved.</p>
          </Col>
        </Row>
      </Container>
    </footer>
  );
};

export default Footer;