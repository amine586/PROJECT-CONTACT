import React, { useState, useEffect, useCallback } from 'react';
import './MessagesList.css';
import { FaEdit, FaTrash, FaSave, FaTimes, FaFilePdf, FaFileCsv, FaFileExcel } from 'react-icons/fa';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import logo from './ngbs.jpeg';
import { saveAs } from 'file-saver';

const MessagesList = () => {
  const [messages, setMessages] = useState([]);
  const [editingMessageId, setEditingMessageId] = useState(null);
  const [editedMessage, setEditedMessage] = useState({
    nom: '',
    prenom: '',
    email: '',
    message: '',
    telephone: '' 
  });
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const fetchMessages = useCallback(async () => {
    try {
      const response = await fetch('http://127.0.0.1:5000/api/messages');
      const data = await response.json();
      setMessages(data);
    } catch (error) {
      setError('Erreur lors du chargement des messages');
    }
  }, []);

  useEffect(() => {
    fetchMessages();
  }, [fetchMessages]);

  const deleteMessage = async (id) => {
    if (window.confirm('Voulez-vous vraiment supprimer ce message ?')) {
      try {
        const response = await fetch(`http://127.0.0.1:5000/api/messages/${id}`, {
          method: 'DELETE'
        });
        if (response.ok) {
          setSuccessMessage('Message supprimé avec succès');
          setMessages(messages.filter(message => message.id !== id));
        } else {
          setError('Erreur lors de la suppression du message');
        }
      } catch (error) {
        setError('Erreur de connexion au serveur');
      }
    }
  };

  const startEditing = (message) => {
    setEditingMessageId(message.id);
    setEditedMessage({
      nom: message.nom,
      prenom: message.prenom,
      email: message.email,
      message: message.message,
      telephone: message.telephone 
    });
  };

  const cancelEditing = () => {
    setEditingMessageId(null);
    setEditedMessage({
      nom: '',
      prenom: '',
      email: '',
      message: '',
      telephone: '' 
    });
  };

  const saveMessage = async (id) => {
    try {
      const response = await fetch(`http://127.0.0.1:5000/api/messages/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editedMessage)
      });
      if (response.ok) {
        setSuccessMessage('Message modifié avec succès');
        setEditingMessageId(null);
        fetchMessages();
      } else {
        setError('Erreur lors de la modification du message');
      }
    } catch (error) {
      setError('Erreur de connexion au serveur');
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setEditedMessage({ ...editedMessage, [name]: value });
  };

  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value.toLowerCase());
  };

  const filteredMessages = messages.filter(message => {
    return (
      message.nom.toLowerCase().includes(searchTerm) ||
      message.prenom.toLowerCase().includes(searchTerm) ||
      message.email.toLowerCase().includes(searchTerm) ||
      message.message.toLowerCase().includes(searchTerm) ||
      (message.telephone && message.telephone.toLowerCase().includes(searchTerm)) 
    );
  });

  const exportToPDF = () => {
    const doc = new jsPDF();
    doc.addImage(logo, 'PNG', 10, 10, 30, 30);
    doc.text('Liste des Messages', 80, 20);
    const tableColumn = ['ID', 'Nom', 'Prénom', 'Email', 'Téléphone', 'Message'];
    const tableRows = filteredMessages.map(msg => [
      msg.id,
      msg.nom,
      msg.prenom,
      msg.email,
      msg.telephone, 
      msg.message
    ]);
    doc.autoTable(tableColumn, tableRows, {
      startY: 50,
      styles: {
        fillColor: [255, 255, 255],
        textColor: [0, 0, 0],
        fontSize: 10
      },
      headStyles: {
        fillColor: [0, 123, 255],
        textColor: [255, 255, 255],
        fontSize: 12
      },
      alternateRowStyles: {
        fillColor: [240, 240, 240]
      },
      margin: { top: 40 }
    });
    doc.save('messages.pdf');
  };

  const exportToCSV = async () => {
    try {
      const response = await fetch('http://127.0.0.1:5000/api/messages/export/csv');
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'messages.csv');
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      setError('Erreur lors de l\'exportation CSV');
    }
  };

  const exportToExcel = async () => {
    try {
      const response = await fetch('http://127.0.0.1:5000/api/messages/export/excel');
      const blob = await response.blob();
      saveAs(blob, 'messages.xlsx');
    } catch (error) {
      setError('Erreur lors de l\'exportation Excel');
    }
  };

  return (
    <div className="messages-list-container">
      <h2>Liste des Messages</h2>
      <input
        type="text"
        placeholder="Rechercher..."
        value={searchTerm}
        onChange={handleSearchChange}
        className="search-input"
      />
      {error && <p className="error-message">{error}</p>}
      {successMessage && (
        <p className={successMessage.includes('modifié') ? 'success-message success-green' : 'success-message success-orange'}>
          {successMessage}
        </p>
      )}
      <ul>
        {filteredMessages.length > 0 ? (
          filteredMessages.map((message) => (
            <li key={message.id}>
              {editingMessageId === message.id ? (
                <div className="message-editing">
                  <input
                    type="text"
                    name="nom"
                    value={editedMessage.nom}
                    onChange={handleChange}
                  />
                  <input
                    type="text"
                    name="prenom"
                    value={editedMessage.prenom}
                    onChange={handleChange}
                  />
                  <input
                    type="email"
                    name="email"
                    value={editedMessage.email}
                    onChange={handleChange}
                  />
                  <input
                    type="text"
                    name="telephone"
                    value={editedMessage.telephone}
                    onChange={handleChange}
                  />
                  <textarea
                    name="message"
                    value={editedMessage.message}
                    onChange={handleChange}
                  />
                  <button className="save-btn" onClick={() => saveMessage(message.id)}>
                    <FaSave />
                  </button>
                  <button className="cancel-btn" onClick={cancelEditing}>
                    <FaTimes />
                  </button>
                </div>
              ) : (
                <div className="message-content">
                  <p><strong>Nom:</strong> {message.nom}</p>
                  <p><strong>Prénom:</strong> {message.prenom}</p>
                  <p><strong>Email:</strong> {message.email}</p>
                  <p><strong>Téléphone:</strong> {message.telephone}</p> 
                  <p><strong>Message:</strong> {message.message}</p>
                  <button className="edit-btn" onClick={() => startEditing(message)}>
                    <FaEdit />
                  </button>
                  <button className="delete-btn" onClick={() => deleteMessage(message.id)}>
                    <FaTrash />
                  </button>
                </div>
              )}
            </li>
          ))
        ) : (
          <p>Aucun message trouvé</p>
        )}
      </ul>
      <div className="export-buttons">
        <button onClick={exportToPDF}>
          <FaFilePdf /> Exporter en PDF
        </button>
        <button onClick={exportToCSV}>
          <FaFileCsv /> Exporter en CSV
        </button>
        <button onClick={exportToExcel}>
          <FaFileExcel /> Exporter en Excel
        </button>
      </div>
    </div>
  );
};

export default MessagesList;
