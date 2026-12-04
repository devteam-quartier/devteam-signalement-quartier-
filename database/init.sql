--
-- PostgreSQL database dump
--

\restrict Ik2qmJM1S7gxj0acY4PR4YFfesRzTRrmB7DSuPsndsPVHCJucYKURE4V10eGcrV

-- Dumped from database version 17.12
-- Dumped by pg_dump version 17.12

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: affectation; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.affectation (
    id_affectation integer NOT NULL,
    date_affectation timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    priorite character varying(20) DEFAULT 'MOYENNE'::character varying NOT NULL,
    delai_cible date NOT NULL,
    date_fin timestamp without time zone,
    id_signalement integer NOT NULL,
    id_service integer NOT NULL,
    id_responsable integer NOT NULL,
    id_agent integer,
    CONSTRAINT chk_priorite CHECK (((priorite)::text = ANY ((ARRAY['BASSE'::character varying, 'MOYENNE'::character varying, 'HAUTE'::character varying, 'URGENTE'::character varying])::text[])))
);


--
-- Name: affectation_id_affectation_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.affectation_id_affectation_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: affectation_id_affectation_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.affectation_id_affectation_seq OWNED BY public.affectation.id_affectation;


--
-- Name: categorie; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.categorie (
    id_categorie integer NOT NULL,
    nom_categorie character varying(100) NOT NULL,
    description text,
    actif boolean DEFAULT true NOT NULL
);


--
-- Name: categorie_id_categorie_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.categorie_id_categorie_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: categorie_id_categorie_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.categorie_id_categorie_seq OWNED BY public.categorie.id_categorie;


--
-- Name: commentaire; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.commentaire (
    id_commentaire integer NOT NULL,
    contenu text NOT NULL,
    type_commentaire character varying(20) DEFAULT 'PUBLIC'::character varying NOT NULL,
    date_creation timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    id_signalement integer NOT NULL,
    id_utilisateur integer NOT NULL,
    CONSTRAINT chk_type_commentaire CHECK (((type_commentaire)::text = ANY ((ARRAY['PUBLIC'::character varying, 'INTERNE'::character varying])::text[])))
);


--
-- Name: commentaire_id_commentaire_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.commentaire_id_commentaire_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: commentaire_id_commentaire_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.commentaire_id_commentaire_seq OWNED BY public.commentaire.id_commentaire;


--
-- Name: historique_statut; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.historique_statut (
    id_historique integer NOT NULL,
    ancien_statut character varying(30),
    nouveau_statut character varying(30) NOT NULL,
    date_changement timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    motif text,
    id_signalement integer NOT NULL,
    id_utilisateur integer NOT NULL,
    CONSTRAINT chk_ancien_statut CHECK (((ancien_statut IS NULL) OR ((ancien_statut)::text = ANY ((ARRAY['SIGNALE'::character varying, 'VALIDE'::character varying, 'PRIS_EN_CHARGE'::character varying, 'EN_COURS'::character varying, 'RESOLU'::character varying, 'REJETE'::character varying])::text[])))),
    CONSTRAINT chk_nouveau_statut CHECK (((nouveau_statut)::text = ANY ((ARRAY['SIGNALE'::character varying, 'VALIDE'::character varying, 'PRIS_EN_CHARGE'::character varying, 'EN_COURS'::character varying, 'RESOLU'::character varying, 'REJETE'::character varying])::text[])))
);


--
-- Name: historique_statut_id_historique_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.historique_statut_id_historique_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: historique_statut_id_historique_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.historique_statut_id_historique_seq OWNED BY public.historique_statut.id_historique;


--
-- Name: localisation; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.localisation (
    id_localisation integer NOT NULL,
    latitude numeric(10,7) NOT NULL,
    longitude numeric(10,7) NOT NULL,
    adresse text,
    id_quartier integer NOT NULL,
    id_signalement integer NOT NULL,
    CONSTRAINT chk_latitude CHECK (((latitude >= ('-90'::integer)::numeric) AND (latitude <= (90)::numeric))),
    CONSTRAINT chk_longitude CHECK (((longitude >= ('-180'::integer)::numeric) AND (longitude <= (180)::numeric)))
);


--
-- Name: localisation_id_localisation_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.localisation_id_localisation_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: localisation_id_localisation_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.localisation_id_localisation_seq OWNED BY public.localisation.id_localisation;


--
-- Name: moderation; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.moderation (
    id_moderation integer NOT NULL,
    decision character varying(30) NOT NULL,
    motif text,
    date_moderation timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    id_signalement integer NOT NULL,
    id_moderateur integer NOT NULL,
    id_photo integer,
    CONSTRAINT chk_decision_moderation CHECK (((decision)::text = ANY ((ARRAY['VALIDE'::character varying, 'REJETE'::character varying, 'CONTENU_INAPPROPRIE'::character varying, 'PHOTO_A_VERIFIER'::character varying])::text[])))
);


--
-- Name: moderation_id_moderation_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.moderation_id_moderation_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: moderation_id_moderation_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.moderation_id_moderation_seq OWNED BY public.moderation.id_moderation;


--
-- Name: notification; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.notification (
    id_notification integer NOT NULL,
    message text NOT NULL,
    type_notification character varying(50) NOT NULL,
    date_envoi timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    lu boolean DEFAULT false NOT NULL,
    id_utilisateur integer NOT NULL,
    id_signalement integer
);


--
-- Name: notification_id_notification_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.notification_id_notification_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: notification_id_notification_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.notification_id_notification_seq OWNED BY public.notification.id_notification;


--
-- Name: permission; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.permission (
    id_permission integer NOT NULL,
    nom_permission character varying(100) NOT NULL,
    description text
);


--
-- Name: permission_id_permission_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.permission_id_permission_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: permission_id_permission_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.permission_id_permission_seq OWNED BY public.permission.id_permission;


--
-- Name: photo; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.photo (
    id_photo integer NOT NULL,
    chemin_fichier text NOT NULL,
    type_photo character varying(30) NOT NULL,
    date_ajout timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    id_signalement integer NOT NULL,
    id_utilisateur integer NOT NULL,
    CONSTRAINT chk_type_photo CHECK (((type_photo)::text = ANY ((ARRAY['INITIALE'::character varying, 'APRES_INTERVENTION'::character varying])::text[])))
);


--
-- Name: photo_id_photo_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.photo_id_photo_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: photo_id_photo_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.photo_id_photo_seq OWNED BY public.photo.id_photo;


--
-- Name: quartier; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.quartier (
    id_quartier integer NOT NULL,
    nom_quartier character varying(100) NOT NULL,
    description text,
    actif boolean DEFAULT true NOT NULL
);


--
-- Name: quartier_id_quartier_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.quartier_id_quartier_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: quartier_id_quartier_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.quartier_id_quartier_seq OWNED BY public.quartier.id_quartier;


--
-- Name: role; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.role (
    id_role integer NOT NULL,
    nom_role character varying(50) NOT NULL,
    description text
);


--
-- Name: role_id_role_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.role_id_role_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: role_id_role_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.role_id_role_seq OWNED BY public.role.id_role;


--
-- Name: role_permission; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.role_permission (
    id_role integer NOT NULL,
    id_permission integer NOT NULL
);


--
-- Name: service_technique; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.service_technique (
    id_service integer NOT NULL,
    nom_service character varying(100) NOT NULL,
    description text,
    telephone character varying(20),
    email character varying(150),
    actif boolean DEFAULT true NOT NULL
);


--
-- Name: service_technique_id_service_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.service_technique_id_service_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: service_technique_id_service_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.service_technique_id_service_seq OWNED BY public.service_technique.id_service;


--
-- Name: signalement; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.signalement (
    id_signalement integer NOT NULL,
    titre character varying(200) NOT NULL,
    description text NOT NULL,
    date_creation timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    statut character varying(30) DEFAULT 'SIGNALE'::character varying NOT NULL,
    identite_publique boolean DEFAULT true NOT NULL,
    id_utilisateur integer NOT NULL,
    id_categorie integer NOT NULL,
    CONSTRAINT chk_statut_signalement CHECK (((statut)::text = ANY ((ARRAY['SIGNALE'::character varying, 'VALIDE'::character varying, 'PRIS_EN_CHARGE'::character varying, 'EN_COURS'::character varying, 'RESOLU'::character varying, 'REJETE'::character varying])::text[])))
);


--
-- Name: signalement_id_signalement_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.signalement_id_signalement_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: signalement_id_signalement_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.signalement_id_signalement_seq OWNED BY public.signalement.id_signalement;


--
-- Name: signalement_similaire; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.signalement_similaire (
    id_similarite integer NOT NULL,
    id_signalement_1 integer NOT NULL,
    id_signalement_2 integer NOT NULL,
    score_similarite numeric(5,2),
    decision character varying(30) DEFAULT 'EN_ATTENTE'::character varying NOT NULL,
    date_detection timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT chk_decision_similaire CHECK (((decision)::text = ANY ((ARRAY['EN_ATTENTE'::character varying, 'DOUBLON_CONFIRME'::character varying, 'PROBLEMES_DISTINCTS'::character varying])::text[]))),
    CONSTRAINT chk_score_similarite CHECK (((score_similarite IS NULL) OR ((score_similarite >= (0)::numeric) AND (score_similarite <= (100)::numeric)))),
    CONSTRAINT chk_signalements_differents CHECK ((id_signalement_1 <> id_signalement_2))
);


--
-- Name: signalement_similaire_id_similarite_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.signalement_similaire_id_similarite_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: signalement_similaire_id_similarite_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.signalement_similaire_id_similarite_seq OWNED BY public.signalement_similaire.id_similarite;


--
-- Name: soutien; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.soutien (
    id_soutien integer NOT NULL,
    date_soutien timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    id_citoyen integer NOT NULL,
    id_signalement integer NOT NULL
);


--
-- Name: soutien_id_soutien_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.soutien_id_soutien_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: soutien_id_soutien_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.soutien_id_soutien_seq OWNED BY public.soutien.id_soutien;


--
-- Name: utilisateur; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.utilisateur (
    id_utilisateur integer NOT NULL,
    nom character varying(100) NOT NULL,
    prenom character varying(100) NOT NULL,
    email character varying(150) NOT NULL,
    mot_de_passe_hash text NOT NULL,
    telephone character varying(20),
    photo_profil text,
    date_creation timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    statut_compte character varying(20) DEFAULT 'ACTIF'::character varying NOT NULL,
    id_role integer NOT NULL,
    CONSTRAINT chk_statut_compte CHECK (((statut_compte)::text = ANY ((ARRAY['ACTIF'::character varying, 'DESACTIVE'::character varying])::text[])))
);


--
-- Name: utilisateur_id_utilisateur_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.utilisateur_id_utilisateur_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: utilisateur_id_utilisateur_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.utilisateur_id_utilisateur_seq OWNED BY public.utilisateur.id_utilisateur;


--
-- Name: affectation id_affectation; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.affectation ALTER COLUMN id_affectation SET DEFAULT nextval('public.affectation_id_affectation_seq'::regclass);


--
-- Name: categorie id_categorie; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.categorie ALTER COLUMN id_categorie SET DEFAULT nextval('public.categorie_id_categorie_seq'::regclass);


--
-- Name: commentaire id_commentaire; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.commentaire ALTER COLUMN id_commentaire SET DEFAULT nextval('public.commentaire_id_commentaire_seq'::regclass);


--
-- Name: historique_statut id_historique; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.historique_statut ALTER COLUMN id_historique SET DEFAULT nextval('public.historique_statut_id_historique_seq'::regclass);


--
-- Name: localisation id_localisation; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.localisation ALTER COLUMN id_localisation SET DEFAULT nextval('public.localisation_id_localisation_seq'::regclass);


--
-- Name: moderation id_moderation; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.moderation ALTER COLUMN id_moderation SET DEFAULT nextval('public.moderation_id_moderation_seq'::regclass);


--
-- Name: notification id_notification; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.notification ALTER COLUMN id_notification SET DEFAULT nextval('public.notification_id_notification_seq'::regclass);


--
-- Name: permission id_permission; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.permission ALTER COLUMN id_permission SET DEFAULT nextval('public.permission_id_permission_seq'::regclass);


--
-- Name: photo id_photo; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.photo ALTER COLUMN id_photo SET DEFAULT nextval('public.photo_id_photo_seq'::regclass);


--
-- Name: quartier id_quartier; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.quartier ALTER COLUMN id_quartier SET DEFAULT nextval('public.quartier_id_quartier_seq'::regclass);


--
-- Name: role id_role; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.role ALTER COLUMN id_role SET DEFAULT nextval('public.role_id_role_seq'::regclass);


--
-- Name: service_technique id_service; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.service_technique ALTER COLUMN id_service SET DEFAULT nextval('public.service_technique_id_service_seq'::regclass);


--
-- Name: signalement id_signalement; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.signalement ALTER COLUMN id_signalement SET DEFAULT nextval('public.signalement_id_signalement_seq'::regclass);


--
-- Name: signalement_similaire id_similarite; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.signalement_similaire ALTER COLUMN id_similarite SET DEFAULT nextval('public.signalement_similaire_id_similarite_seq'::regclass);


--
-- Name: soutien id_soutien; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.soutien ALTER COLUMN id_soutien SET DEFAULT nextval('public.soutien_id_soutien_seq'::regclass);


--
-- Name: utilisateur id_utilisateur; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.utilisateur ALTER COLUMN id_utilisateur SET DEFAULT nextval('public.utilisateur_id_utilisateur_seq'::regclass);


--
-- Data for Name: affectation; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.affectation (id_affectation, date_affectation, priorite, delai_cible, date_fin, id_signalement, id_service, id_responsable, id_agent) FROM stdin;
\.


--
-- Data for Name: categorie; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.categorie (id_categorie, nom_categorie, description, actif) FROM stdin;
1	VOIRIE	Nids-de-poule et routes degradees	t
2	ECLAIRAGE_PUBLIC	Pannes de lampadaires et problemes d eclairage	t
3	DECHETS	Depots sauvages et poubelles debordantes	t
4	ESPACES_VERTS	Arbres abimes et espaces verts mal entretenus	t
5	ASSAINISSEMENT	Canalisations bouchees et problemes d evacuation	t
6	EAU	Fuites d eau et problemes de distribution	t
7	SIGNALISATION	Panneaux et signalisations endommages	t
8	MOBILIER_URBAIN	Bancs et equipements urbains casses	t
9	AUTRE	Autres problemes non repertories	t
\.


--
-- Data for Name: commentaire; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.commentaire (id_commentaire, contenu, type_commentaire, date_creation, id_signalement, id_utilisateur) FROM stdin;
\.


--
-- Data for Name: historique_statut; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.historique_statut (id_historique, ancien_statut, nouveau_statut, date_changement, motif, id_signalement, id_utilisateur) FROM stdin;
\.


--
-- Data for Name: localisation; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.localisation (id_localisation, latitude, longitude, adresse, id_quartier, id_signalement) FROM stdin;
\.


--
-- Data for Name: moderation; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.moderation (id_moderation, decision, motif, date_moderation, id_signalement, id_moderateur, id_photo) FROM stdin;
\.


--
-- Data for Name: notification; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.notification (id_notification, message, type_notification, date_envoi, lu, id_utilisateur, id_signalement) FROM stdin;
\.


--
-- Data for Name: permission; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.permission (id_permission, nom_permission, description) FROM stdin;
1	CONSULTER_SIGNALEMENTS	Consulter les signalements publics
2	CREER_SIGNALEMENT	Creer un nouveau signalement
3	MODIFIER_PROFIL	Modifier son profil personnel
4	SUIVRE_SIGNALEMENT	Suivre ses propres signalements
5	SOUTENIR_SIGNALEMENT	Soutenir un signalement existant
6	AJOUTER_COMMENTAIRE	Ajouter un commentaire
7	GERER_NOTIFICATIONS	Consulter et gerer ses notifications
8	VALIDER_SIGNALEMENT	Valider un signalement
9	REJETER_SIGNALEMENT	Rejeter un signalement
10	MODERER_CONTENU	Verifier et moderer les contenus et photos
11	GERER_DOUBLONS	Examiner les signalements similaires
12	CONSULTER_AFFECTATIONS	Consulter les signalements affectes
13	PRENDRE_EN_CHARGE	Prendre en charge un signalement
14	MODIFIER_STATUT	Modifier le statut d un signalement
15	AJOUTER_PHOTO_INTERVENTION	Ajouter une photo apres intervention
16	AFFECTER_SIGNALEMENT	Affecter un signalement a un service ou agent
17	DEFINIR_PRIORITE_DELAI	Definir la priorite et le delai cible
18	CONSULTER_STATISTIQUES	Consulter les tableaux de bord et statistiques
19	EXPORTER_DONNEES	Exporter les donnees et statistiques
20	GERER_UTILISATEURS	Consulter et gerer les comptes utilisateurs
21	GERER_CATEGORIES	Creer, modifier et desactiver les categories
22	GERER_SERVICES	Gerer les services techniques
23	CONFIGURER_APPLICATION	Configurer les parametres de l application
\.


--
-- Data for Name: photo; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.photo (id_photo, chemin_fichier, type_photo, date_ajout, id_signalement, id_utilisateur) FROM stdin;
\.


--
-- Data for Name: quartier; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.quartier (id_quartier, nom_quartier, description, actif) FROM stdin;
1	Amriou	Quartier de la ville de Bejaia	t
2	Sidi Ahmed	Quartier de Bejaia	t
3	Ihaddaden	Quartier de Bejaia	t
4	Ighil Ouazoug	Quartier de Bejaia	t
5	Sidi Ali Lebhar	Quartier de Bejaia	t
6	Quartier Seghir	Quartier de Bejaia	t
7	Tobbal	Cite de Bejaia	t
8	Naceria	Quartier de Bejaia	t
9	Bir Slam	Quartier de Bejaia	t
10	Boukhiama	Localite de la commune de Bejaia	t
11	Targa Ouzemour	Quartier et localite de Bejaia	t
12	Tala Merkha	Quartier de Bejaia	t
13	Ighil Oumriou	Quartier de Bejaia	t
14	Cite Abane Ramdane	Cite de Bejaia	t
15	Cite 5 Juillet	Cite de Bejaia	t
16	Les Oliviers	Quartier de Bejaia	t
17	Bab El Louz	Quartier de la vieille ville	t
18	Sidi Touati	Quartier de la vieille ville	t
19	Keramane	Quartier de la vieille ville	t
20	Acherchour	Quartier de la vieille ville	t
\.


--
-- Data for Name: role; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.role (id_role, nom_role, description) FROM stdin;
1	CITOYEN	Utilisateur qui cree et suit des signalements
2	MODERATEUR	Utilisateur qui verifie et modere les signalements
3	AGENT_TECHNIQUE	Utilisateur qui realise les interventions techniques
4	RESPONSABLE	Utilisateur qui affecte les signalements et supervise les interventions
5	ADMINISTRATEUR	Utilisateur qui administre la plateforme
\.


--
-- Data for Name: role_permission; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.role_permission (id_role, id_permission) FROM stdin;
1	1
2	1
3	1
4	1
1	2
1	3
1	4
1	5
1	6
2	6
3	6
1	7
2	8
2	9
2	10
2	11
3	12
3	13
3	14
3	15
4	16
4	17
4	18
4	19
5	20
5	21
5	22
5	23
\.


--
-- Data for Name: service_technique; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.service_technique (id_service, nom_service, description, telephone, email, actif) FROM stdin;
1	Service Voirie	Reparation des routes et des trottoirs	\N	\N	t
2	Service Eclairage Public	Maintenance des lampadaires et de l eclairage public	\N	\N	t
3	Service Proprete et Dechets	Collecte des dechets et nettoyage des espaces publics	\N	\N	t
4	Service Espaces Verts	Entretien des arbres, jardins et espaces verts	\N	\N	t
5	Service Assainissement	Entretien et reparation des canalisations	\N	\N	t
6	Service Eau	Intervention sur les fuites et problemes de distribution d eau	\N	\N	t
7	Service Signalisation	Installation et reparation des panneaux de signalisation	\N	\N	t
8	Service Mobilier Urbain	Reparation des bancs et equipements urbains	\N	\N	t
9	Service General	Traitement des problemes divers	\N	\N	t
\.


--
-- Data for Name: signalement; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.signalement (id_signalement, titre, description, date_creation, statut, identite_publique, id_utilisateur, id_categorie) FROM stdin;
\.


--
-- Data for Name: signalement_similaire; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.signalement_similaire (id_similarite, id_signalement_1, id_signalement_2, score_similarite, decision, date_detection) FROM stdin;
\.


--
-- Data for Name: soutien; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.soutien (id_soutien, date_soutien, id_citoyen, id_signalement) FROM stdin;
\.


--
-- Data for Name: utilisateur; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.utilisateur (id_utilisateur, nom, prenom, email, mot_de_passe_hash, telephone, photo_profil, date_creation, statut_compte, id_role) FROM stdin;
\.


--
-- Name: affectation_id_affectation_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.affectation_id_affectation_seq', 1, false);


--
-- Name: categorie_id_categorie_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.categorie_id_categorie_seq', 9, true);


--
-- Name: commentaire_id_commentaire_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.commentaire_id_commentaire_seq', 1, false);


--
-- Name: historique_statut_id_historique_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.historique_statut_id_historique_seq', 1, false);


--
-- Name: localisation_id_localisation_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.localisation_id_localisation_seq', 1, false);


--
-- Name: moderation_id_moderation_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.moderation_id_moderation_seq', 1, false);


--
-- Name: notification_id_notification_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.notification_id_notification_seq', 1, false);


--
-- Name: permission_id_permission_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.permission_id_permission_seq', 23, true);


--
-- Name: photo_id_photo_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.photo_id_photo_seq', 1, false);


--
-- Name: quartier_id_quartier_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.quartier_id_quartier_seq', 20, true);


--
-- Name: role_id_role_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.role_id_role_seq', 5, true);


--
-- Name: service_technique_id_service_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.service_technique_id_service_seq', 9, true);


--
-- Name: signalement_id_signalement_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.signalement_id_signalement_seq', 1, false);


--
-- Name: signalement_similaire_id_similarite_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.signalement_similaire_id_similarite_seq', 1, false);


--
-- Name: soutien_id_soutien_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.soutien_id_soutien_seq', 1, false);


--
-- Name: utilisateur_id_utilisateur_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.utilisateur_id_utilisateur_seq', 1, false);


--
-- Name: affectation affectation_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.affectation
    ADD CONSTRAINT affectation_pkey PRIMARY KEY (id_affectation);


--
-- Name: categorie categorie_nom_categorie_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.categorie
    ADD CONSTRAINT categorie_nom_categorie_key UNIQUE (nom_categorie);


--
-- Name: categorie categorie_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.categorie
    ADD CONSTRAINT categorie_pkey PRIMARY KEY (id_categorie);


--
-- Name: commentaire commentaire_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.commentaire
    ADD CONSTRAINT commentaire_pkey PRIMARY KEY (id_commentaire);


--
-- Name: historique_statut historique_statut_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.historique_statut
    ADD CONSTRAINT historique_statut_pkey PRIMARY KEY (id_historique);


--
-- Name: localisation localisation_id_signalement_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.localisation
    ADD CONSTRAINT localisation_id_signalement_key UNIQUE (id_signalement);


--
-- Name: localisation localisation_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.localisation
    ADD CONSTRAINT localisation_pkey PRIMARY KEY (id_localisation);


--
-- Name: moderation moderation_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.moderation
    ADD CONSTRAINT moderation_pkey PRIMARY KEY (id_moderation);


--
-- Name: notification notification_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.notification
    ADD CONSTRAINT notification_pkey PRIMARY KEY (id_notification);


--
-- Name: permission permission_nom_permission_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.permission
    ADD CONSTRAINT permission_nom_permission_key UNIQUE (nom_permission);


--
-- Name: permission permission_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.permission
    ADD CONSTRAINT permission_pkey PRIMARY KEY (id_permission);


--
-- Name: photo photo_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.photo
    ADD CONSTRAINT photo_pkey PRIMARY KEY (id_photo);


--
-- Name: quartier quartier_nom_quartier_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.quartier
    ADD CONSTRAINT quartier_nom_quartier_key UNIQUE (nom_quartier);


--
-- Name: quartier quartier_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.quartier
    ADD CONSTRAINT quartier_pkey PRIMARY KEY (id_quartier);


--
-- Name: role role_nom_role_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.role
    ADD CONSTRAINT role_nom_role_key UNIQUE (nom_role);


--
-- Name: role_permission role_permission_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.role_permission
    ADD CONSTRAINT role_permission_pkey PRIMARY KEY (id_role, id_permission);


--
-- Name: role role_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.role
    ADD CONSTRAINT role_pkey PRIMARY KEY (id_role);


--
-- Name: service_technique service_technique_nom_service_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.service_technique
    ADD CONSTRAINT service_technique_nom_service_key UNIQUE (nom_service);


--
-- Name: service_technique service_technique_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.service_technique
    ADD CONSTRAINT service_technique_pkey PRIMARY KEY (id_service);


--
-- Name: signalement signalement_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.signalement
    ADD CONSTRAINT signalement_pkey PRIMARY KEY (id_signalement);


--
-- Name: signalement_similaire signalement_similaire_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.signalement_similaire
    ADD CONSTRAINT signalement_similaire_pkey PRIMARY KEY (id_similarite);


--
-- Name: soutien soutien_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.soutien
    ADD CONSTRAINT soutien_pkey PRIMARY KEY (id_soutien);


--
-- Name: signalement_similaire uq_signalements_similaires; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.signalement_similaire
    ADD CONSTRAINT uq_signalements_similaires UNIQUE (id_signalement_1, id_signalement_2);


--
-- Name: soutien uq_soutien_citoyen_signalement; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.soutien
    ADD CONSTRAINT uq_soutien_citoyen_signalement UNIQUE (id_citoyen, id_signalement);


--
-- Name: utilisateur utilisateur_email_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.utilisateur
    ADD CONSTRAINT utilisateur_email_key UNIQUE (email);


--
-- Name: utilisateur utilisateur_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.utilisateur
    ADD CONSTRAINT utilisateur_pkey PRIMARY KEY (id_utilisateur);


--
-- Name: idx_historique_date; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_historique_date ON public.historique_statut USING btree (date_changement DESC);


--
-- Name: idx_localisation_latitude_longitude; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_localisation_latitude_longitude ON public.localisation USING btree (latitude, longitude);


--
-- Name: idx_notification_utilisateur_non_lues; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_notification_utilisateur_non_lues ON public.notification USING btree (id_utilisateur, lu);


--
-- Name: idx_signalement_date; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_signalement_date ON public.signalement USING btree (date_creation DESC);


--
-- Name: affectation fk_affectation_agent; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.affectation
    ADD CONSTRAINT fk_affectation_agent FOREIGN KEY (id_agent) REFERENCES public.utilisateur(id_utilisateur);


--
-- Name: affectation fk_affectation_responsable; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.affectation
    ADD CONSTRAINT fk_affectation_responsable FOREIGN KEY (id_responsable) REFERENCES public.utilisateur(id_utilisateur);


--
-- Name: affectation fk_affectation_service; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.affectation
    ADD CONSTRAINT fk_affectation_service FOREIGN KEY (id_service) REFERENCES public.service_technique(id_service);


--
-- Name: affectation fk_affectation_signalement; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.affectation
    ADD CONSTRAINT fk_affectation_signalement FOREIGN KEY (id_signalement) REFERENCES public.signalement(id_signalement);


--
-- Name: commentaire fk_commentaire_signalement; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.commentaire
    ADD CONSTRAINT fk_commentaire_signalement FOREIGN KEY (id_signalement) REFERENCES public.signalement(id_signalement);


--
-- Name: commentaire fk_commentaire_utilisateur; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.commentaire
    ADD CONSTRAINT fk_commentaire_utilisateur FOREIGN KEY (id_utilisateur) REFERENCES public.utilisateur(id_utilisateur);


--
-- Name: historique_statut fk_historique_signalement; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.historique_statut
    ADD CONSTRAINT fk_historique_signalement FOREIGN KEY (id_signalement) REFERENCES public.signalement(id_signalement);


--
-- Name: historique_statut fk_historique_utilisateur; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.historique_statut
    ADD CONSTRAINT fk_historique_utilisateur FOREIGN KEY (id_utilisateur) REFERENCES public.utilisateur(id_utilisateur);


--
-- Name: localisation fk_localisation_quartier; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.localisation
    ADD CONSTRAINT fk_localisation_quartier FOREIGN KEY (id_quartier) REFERENCES public.quartier(id_quartier);


--
-- Name: localisation fk_localisation_signalement; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.localisation
    ADD CONSTRAINT fk_localisation_signalement FOREIGN KEY (id_signalement) REFERENCES public.signalement(id_signalement);


--
-- Name: moderation fk_moderation_moderateur; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.moderation
    ADD CONSTRAINT fk_moderation_moderateur FOREIGN KEY (id_moderateur) REFERENCES public.utilisateur(id_utilisateur);


--
-- Name: moderation fk_moderation_photo; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.moderation
    ADD CONSTRAINT fk_moderation_photo FOREIGN KEY (id_photo) REFERENCES public.photo(id_photo);


--
-- Name: moderation fk_moderation_signalement; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.moderation
    ADD CONSTRAINT fk_moderation_signalement FOREIGN KEY (id_signalement) REFERENCES public.signalement(id_signalement);


--
-- Name: notification fk_notification_signalement; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.notification
    ADD CONSTRAINT fk_notification_signalement FOREIGN KEY (id_signalement) REFERENCES public.signalement(id_signalement);


--
-- Name: notification fk_notification_utilisateur; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.notification
    ADD CONSTRAINT fk_notification_utilisateur FOREIGN KEY (id_utilisateur) REFERENCES public.utilisateur(id_utilisateur);


--
-- Name: photo fk_photo_signalement; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.photo
    ADD CONSTRAINT fk_photo_signalement FOREIGN KEY (id_signalement) REFERENCES public.signalement(id_signalement);


--
-- Name: photo fk_photo_utilisateur; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.photo
    ADD CONSTRAINT fk_photo_utilisateur FOREIGN KEY (id_utilisateur) REFERENCES public.utilisateur(id_utilisateur);


--
-- Name: signalement fk_signalement_categorie; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.signalement
    ADD CONSTRAINT fk_signalement_categorie FOREIGN KEY (id_categorie) REFERENCES public.categorie(id_categorie);


--
-- Name: signalement fk_signalement_utilisateur; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.signalement
    ADD CONSTRAINT fk_signalement_utilisateur FOREIGN KEY (id_utilisateur) REFERENCES public.utilisateur(id_utilisateur);


--
-- Name: signalement_similaire fk_similaire_1; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.signalement_similaire
    ADD CONSTRAINT fk_similaire_1 FOREIGN KEY (id_signalement_1) REFERENCES public.signalement(id_signalement);


--
-- Name: signalement_similaire fk_similaire_2; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.signalement_similaire
    ADD CONSTRAINT fk_similaire_2 FOREIGN KEY (id_signalement_2) REFERENCES public.signalement(id_signalement);


--
-- Name: soutien fk_soutien_citoyen; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.soutien
    ADD CONSTRAINT fk_soutien_citoyen FOREIGN KEY (id_citoyen) REFERENCES public.utilisateur(id_utilisateur);


--
-- Name: soutien fk_soutien_signalement; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.soutien
    ADD CONSTRAINT fk_soutien_signalement FOREIGN KEY (id_signalement) REFERENCES public.signalement(id_signalement);


--
-- Name: utilisateur fk_utilisateur_role; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.utilisateur
    ADD CONSTRAINT fk_utilisateur_role FOREIGN KEY (id_role) REFERENCES public.role(id_role);


--
-- Name: role_permission role_permission_id_permission_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.role_permission
    ADD CONSTRAINT role_permission_id_permission_fkey FOREIGN KEY (id_permission) REFERENCES public.permission(id_permission);


--
-- Name: role_permission role_permission_id_role_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.role_permission
    ADD CONSTRAINT role_permission_id_role_fkey FOREIGN KEY (id_role) REFERENCES public.role(id_role);


--
-- PostgreSQL database dump complete
--

\unrestrict Ik2qmJM1S7gxj0acY4PR4YFfesRzTRrmB7DSuPsndsPVHCJucYKURE4V10eGcrV

