--
-- PostgreSQL database dump
--

\restrict PZhE8xRIPCIDbxlIGAVyxHUaL7V6aRWBPSWfV1Zmw9Af379TqOU6FehkPaEm0OR

-- Dumped from database version 18.4
-- Dumped by pg_dump version 18.4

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
-- Name: admins; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.admins (
    id integer NOT NULL,
    email character varying(150) NOT NULL,
    hashed_password character varying(255) NOT NULL,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now()
);


ALTER TABLE public.admins OWNER TO postgres;

--
-- Name: admins_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.admins_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.admins_id_seq OWNER TO postgres;

--
-- Name: admins_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.admins_id_seq OWNED BY public.admins.id;


--
-- Name: alembic_version; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.alembic_version (
    version_num character varying(32) NOT NULL
);


ALTER TABLE public.alembic_version OWNER TO postgres;

--
-- Name: bre_rules; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.bre_rules (
    id integer NOT NULL,
    field_name character varying(100) NOT NULL,
    operator character varying(10) NOT NULL,
    value numeric(15,2) NOT NULL,
    rejection_message character varying(255) NOT NULL,
    is_active boolean NOT NULL,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now()
);


ALTER TABLE public.bre_rules OWNER TO postgres;

--
-- Name: bre_rules_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.bre_rules_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.bre_rules_id_seq OWNER TO postgres;

--
-- Name: bre_rules_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.bre_rules_id_seq OWNED BY public.bre_rules.id;


--
-- Name: leads; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.leads (
    id integer NOT NULL,
    full_name character varying(150) NOT NULL,
    mobile_number character varying(15) NOT NULL,
    email character varying(150) NOT NULL,
    date_of_birth date NOT NULL,
    city character varying(100) NOT NULL,
    pincode character varying(10) NOT NULL,
    loan_type character varying(50) NOT NULL,
    employment_type character varying(50) NOT NULL,
    monthly_income numeric(12,2) NOT NULL,
    loan_amount numeric(15,2) NOT NULL,
    property_value numeric(15,2) NOT NULL,
    consent boolean NOT NULL,
    credit_score integer,
    bre_status character varying(30),
    rejection_reasons text,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now()
);


ALTER TABLE public.leads OWNER TO postgres;

--
-- Name: leads_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.leads_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.leads_id_seq OWNER TO postgres;

--
-- Name: leads_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.leads_id_seq OWNED BY public.leads.id;


--
-- Name: admins id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.admins ALTER COLUMN id SET DEFAULT nextval('public.admins_id_seq'::regclass);


--
-- Name: bre_rules id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.bre_rules ALTER COLUMN id SET DEFAULT nextval('public.bre_rules_id_seq'::regclass);


--
-- Name: leads id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.leads ALTER COLUMN id SET DEFAULT nextval('public.leads_id_seq'::regclass);


--
-- Data for Name: admins; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.admins (id, email, hashed_password, created_at, updated_at) FROM stdin;
1	admin@example.com	$argon2id$v=19$m=65536,t=3,p=4$roAadcdPdzhluB/bdoW03Q$oYO4XQNlR71yAv2V1b+MmHneT/o4fjpw821XP48aFEk	2026-08-09 17:33:32.258615+05:30	2026-08-09 17:33:32.258615+05:30
\.


--
-- Data for Name: alembic_version; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.alembic_version (version_num) FROM stdin;
9917d675b3f8
\.


--
-- Data for Name: bre_rules; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.bre_rules (id, field_name, operator, value, rejection_message, is_active, created_at, updated_at) FROM stdin;
2	age	<=	60.00	Age above maximum requirement	t	2026-08-09 16:54:25.345701+05:30	2026-08-09 16:54:25.345701+05:30
3	monthly_income	>=	30000.00	Monthly income below eligibility criteria	t	2026-08-09 16:54:25.345701+05:30	2026-08-09 16:54:25.345701+05:30
5	loan_to_property_ratio	<=	80.00	Loan amount exceeds eligible limit	t	2026-08-09 16:54:25.345701+05:30	2026-08-09 16:54:25.345701+05:30
4	credit_score	>=	780.00	Credit score below minimum requirement	t	2026-08-09 16:54:25.345701+05:30	2026-08-09 16:54:25.345701+05:30
1	age	>=	22.00	Age below minimum requirement	t	2026-08-09 16:54:25.345701+05:30	2026-08-10 04:51:21.327142+05:30
\.


--
-- Data for Name: leads; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.leads (id, full_name, mobile_number, email, date_of_birth, city, pincode, loan_type, employment_type, monthly_income, loan_amount, property_value, consent, credit_score, bre_status, rejection_reasons, created_at, updated_at) FROM stdin;
1	Rahul Sharma	9876543210	rahul@gmail.com	1995-06-15	Delhi	110001	Home Loan	Salaried	60000.00	3000000.00	5000000.00	t	\N	\N	\N	2026-08-09 16:45:18.116446+05:30	2026-08-09 16:45:18.116446+05:30
2	Priya Mehta	9876543211	priya@gmail.com	1993-04-20	Mumbai	400001	Home Loan	Salaried	75000.00	2500000.00	4500000.00	t	745	\N	\N	2026-08-09 16:53:23.656591+05:30	2026-08-09 16:53:23.656591+05:30
3	Priya Gupta	9876543212	priya2@gmail.com	1995-04-20	Mumbai	400001	Home Loan	Salaried	75000.00	2500000.00	4500000.00	t	687	\N	\N	2026-08-09 17:08:59.867235+05:30	2026-08-09 17:08:59.867235+05:30
4	Priya Raj	9872343212	priya112@gmail.com	1985-04-20	Mumbai	400001	Home Loan	Salaried	75000.00	2500000.00	4500000.00	t	793	\N	\N	2026-08-09 17:11:42.13448+05:30	2026-08-09 17:11:42.13448+05:30
5	Pulkit Goyal	9812643212	pulkit12@gmail.com	1995-04-20	Mumbai	400001	Home Loan	Salaried	75000.00	2500000.00	4500000.00	t	731	\N	\N	2026-08-09 17:17:40.993547+05:30	2026-08-09 17:17:40.993547+05:30
6	Vipul Sharma	8529794730	sharmaml123321@gmail.com	2004-06-16	Jaipur	302022	Home Loan	Salaried	32000.00	200000.00	500000.00	t	669	Not Eligible	Credit score below minimum requirement	2026-08-10 00:05:38.855551+05:30	2026-08-10 00:05:38.855551+05:30
7	Kanishka Jingar	6367403700	kanishka@sample.com	2004-03-01	Bhilwaraa	112211	Loan Against Property	Salaried	40000.00	2000000.00	10000000.00	t	761	Not Eligible	Credit score below minimum requirement	2026-08-10 01:01:21.685719+05:30	2026-08-10 01:01:21.685719+05:30
8	Anmol babel	8690465932	anmol@gmail.com	2004-01-01	Jaipur	302022	Home Loan	Salaried	40000.00	1000000.00	2500000.00	t	702	Not Eligible	Credit score below minimum requirement; Age below minimum requirement; Age below minimum requirement; Age below minimum requirement; Age below minimum requirement	2026-08-10 04:35:47.063031+05:30	2026-08-10 04:35:47.063031+05:30
9	Aman Verma	9876501234	aman.verma@gmail.com	2008-05-15	Delhi	110001	Home Loan	Salaried	60000.00	2000000.00	4000000.00	t	695	Not Eligible	Age below minimum requirement; Credit score below minimum requirement; Age below minimum requirement; Age below minimum requirement; Age below minimum requirement; Age below minimum requirement	2026-08-10 04:43:01.455586+05:30	2026-08-10 04:43:01.455586+05:30
\.


--
-- Name: admins_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.admins_id_seq', 1, true);


--
-- Name: bre_rules_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.bre_rules_id_seq', 12, true);


--
-- Name: leads_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.leads_id_seq', 9, true);


--
-- Name: admins admins_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.admins
    ADD CONSTRAINT admins_pkey PRIMARY KEY (id);


--
-- Name: alembic_version alembic_version_pkc; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.alembic_version
    ADD CONSTRAINT alembic_version_pkc PRIMARY KEY (version_num);


--
-- Name: bre_rules bre_rules_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.bre_rules
    ADD CONSTRAINT bre_rules_pkey PRIMARY KEY (id);


--
-- Name: leads leads_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.leads
    ADD CONSTRAINT leads_pkey PRIMARY KEY (id);


--
-- Name: ix_admins_email; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX ix_admins_email ON public.admins USING btree (email);


--
-- Name: ix_admins_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_admins_id ON public.admins USING btree (id);


--
-- Name: ix_bre_rules_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_bre_rules_id ON public.bre_rules USING btree (id);


--
-- Name: ix_leads_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX ix_leads_id ON public.leads USING btree (id);


--
-- Name: ix_leads_mobile_number; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX ix_leads_mobile_number ON public.leads USING btree (mobile_number);


--
-- PostgreSQL database dump complete
--

\unrestrict PZhE8xRIPCIDbxlIGAVyxHUaL7V6aRWBPSWfV1Zmw9Af379TqOU6FehkPaEm0OR

