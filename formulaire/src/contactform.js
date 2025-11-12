import React, { useState } from 'react'; 
import './contactform.css'; 
import { FaUser, FaEnvelope, FaComment, FaPhone } from 'react-icons/fa'; 

const ContactForm = () => {
  const [formData, setFormData] = useState({
    nom: '',
    prenom: '',
    email: '',
    telephone: '',
    message: ''
  });
  const [errors, setErrors] = useState({});
  const [successMessage, setSuccessMessage] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target; 
    setFormData({ ...formData, [name]: value });
  };

  const validate = () => {
    let formErrors = {};
    const emailPattern = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    const namePattern = /^[a-zA-ZÀ-ÿ '-]+$/;
    const phonePattern = /^[0-9]{10}$/; 

    if (!formData.nom.trim()) formErrors.nom = 'Nom est obligatoire';
    else if (!namePattern.test(formData.nom.trim())) formErrors.nom = 'Nom invalide';
    if (!formData.prenom.trim()) formErrors.prenom = 'Prénom est obligatoire';
    else if (!namePattern.test(formData.prenom.trim())) formErrors.prenom = 'Prénom invalide';
    if (!formData.email.trim()) formErrors.email = 'E-mail est obligatoire';
    else if (!emailPattern.test(formData.email.trim())) formErrors.email = 'E-mail invalide';
    if (!formData.telephone.trim()) formErrors.telephone = 'Téléphone est obligatoire';
    else if (!phonePattern.test(formData.telephone.trim())) formErrors.telephone = 'Téléphone invalide';
    if (!formData.message.trim()) formErrors.message = 'Message est obligatoire';
    else if (formData.message.trim().length > 255) formErrors.message = 'Message trop long';
    return formErrors; 
  };

  const handleSubmit = async (e) => {
    e.preventDefault(); 
    const formErrors = validate();
    if (Object.keys(formErrors).length === 0) { 
      try {
        const response = await fetch('http://127.0.0.1:5000/api/contact', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData) 
        });
        if (response.ok) {
          setSuccessMessage('Message envoyé avec succès');
          setFormData({ nom: '', prenom: '', email: '', telephone: '', message: '' }); 
          setErrors({});
        } else {
          const errorData = await response.json(); 
          setErrors({ server: errorData.error || 'Erreur lors de l\'envoi du message' }); 
        }
      } catch (error) {
        setErrors({ server: 'Erreur de connexion au serveur' }); 
      }
    } else {
      setErrors(formErrors); 
    }
  };

  return (
    <div className="contact-form-container">
      <h2>Contact</h2> 
      <form onSubmit={handleSubmit}> 
        <div className="form-group">
          <label><FaUser /> Nom</label>
          <input type="text" name="nom" value={formData.nom} onChange={handleChange} /> 
          {errors.nom && <p className="error-message">{errors.nom}</p>} 
        </div>
        <div className="form-group">
          <label><FaUser /> Prénom</label>
          <input type="text" name="prenom" value={formData.prenom} onChange={handleChange} /> 
          {errors.prenom && <p className="error-message">{errors.prenom}</p>} 
        </div>
        <div className="form-group">
          <label><FaEnvelope /> E-mail</label>
          <input type="email" name="email" value={formData.email} onChange={handleChange} /> 
          {errors.email && <p className="error-message">{errors.email}</p>} 
        </div>
        <div className="form-group">
          <label><FaPhone /> Téléphone</label>
          <input type="text" name="telephone" value={formData.telephone} onChange={handleChange} /> 
          {errors.telephone && <p className="error-message">{errors.telephone}</p>}
        </div>
        <div className="form-group">
          <label><FaComment /> Message</label>
          <textarea name="message" value={formData.message} onChange={handleChange} maxLength="255"></textarea> 
          {errors.message && <p className="error-message">{errors.message}</p>}
        </div>
        <button type="submit">Envoyer</button> 
      </form>
      {successMessage && <p className="success-message">{successMessage}</p>} 
      {errors.server && <p className="error-message">{errors.server}</p>} 
    </div>
  );
};
export default ContactForm;
