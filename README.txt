###Projet de Page de Contact avec React et Node.js
#Description : 

Ce projet consiste à créer une page de contact permettant aux utilisateurs d'envoyer des messages. Les informations soumises (nom, prénom, adresse e-mail professionnelle et message) sont enregistrées dans une base de données MySQL. Le projet utilise React pour le front-end, Node.js avec Express pour le back-end, et MySQL pour la base de données.

### Nouvelles Fonctionnalités

- **Page de Gestion des Messages** : Une nouvelle page permet de gérer la liste des messages envoyés avec les fonctionnalités suivantes :
  - **CRUD** : Modifier, supprimer et ajouter des messages.
  - **Barre de Recherche** : Pour filtrer les messages par nom, prénom, email ou contenu.
  - **Export en PDF** : Un bouton pour exporter la liste des messages en format PDF.


#Prérequis : 

Node.js v20.16.0 ou supérieur
MySQL installé
NPM 
XAMPP

Installation : 
Installer Node.js et XAMPP

Téléchargez et installez Node.js
Téléchargez et installez XAMPP
Configurer la base de données MySQL

Lancez XAMPP et démarrez les services MySQL et Apache.

Ouvrez phpMyAdmin via http://localhost/phpMyAdmin et créez une base de données nommée contact_form.

###Configurer le Front-End

Ouvrez une terminal et exécutez les commandes suivantes :

npx create-react-app formulaire
cd formulaire
npm install react-icons
Configurer le Back-End

Créez un dossier server dans le répertoire du projet :

mkdir server
cd server
npm init -y
npm install express mysql2 dotenv body-parser cors

Créez un fichier server.js et ajoutez le code de configuration du serveur Node.js.

###Exécution du Projet
Front-End
Dans le répertoire formulaire, lancez le serveur de développement React :

cd 'C:\Users\hp\projet page de contact\'
cd formulaire
npm start

Back-End
Dans le répertoire server, lancez le serveur Node.js :

cd 'C:\Users\hp\projet page de contact\'
cd server
node server.js
Assurez-vous que le serveur écoute sur le port 5000.

###Documentation et Utilisation

Front-End : Le formulaire de contact est accessible via l'application React. Les utilisateurs peuvent soumettre leurs informations, qui sont envoyées au serveur Node.js.
Back-End : Le serveur Node.js reçoit les données du formulaire et les enregistre dans la base de données MySQL.
