-- Connect to an existing database (postgres), not drive. This file creates drive when it is missing.
--   psql "host=... user=... dbname=postgres port=... sslmode=disable" -v ON_ERROR_STOP=1 -f deploy/sql/20261126200000_init.sql

SELECT 'CREATE DATABASE drive'
WHERE NOT EXISTS (SELECT 1 FROM pg_database WHERE datname = 'drive')\gexec

\connect drive

CREATE TABLE public.users
(
    id          bigint       NOT NULL,
    name        varchar(40)  NOT NULL,
    account     varchar(12)  NOT NULL,
    password    varchar(255) NOT NULL,
    status      integer      NOT NULL DEFAULT 1,
    role        integer      NOT NULL DEFAULT 0,
    contact     varchar(30),
    avatar      varchar(16),
    remark      varchar(30),
    create_time timestamptz  NOT NULL DEFAULT now(),
    CONSTRAINT users_pkey PRIMARY KEY (id),
    CONSTRAINT uni_users_account UNIQUE (account)
);

CREATE UNIQUE INDEX idx_users_name ON public.users (name);
CREATE INDEX account_password ON public.users (account, password);
CREATE INDEX idx_users_role ON public.users (role);

CREATE TABLE public.logs
(
    id          bigint      NOT NULL,
    event       varchar(32) NOT NULL,
    "desc"      text,
    create_time timestamptz NOT NULL,
    user_id     bigint      NOT NULL,
    CONSTRAINT logs_pkey PRIMARY KEY (id)
);

CREATE INDEX user_id_event ON public.logs (event, user_id);
CREATE INDEX idx_logs_create_time ON public.logs (create_time DESC);

CREATE TABLE public.resources
(
    id             bigint       NOT NULL,
    name           varchar(256),
    full_name      varchar(256) NOT NULL,
    size           bigint       NOT NULL DEFAULT 0,
    type           smallint     NOT NULL,
    suffix         varchar(10)           DEFAULT NULL,
    parent_id      bigint,
    remark         varchar(256)          DEFAULT NULL,
    download_count bigint       NOT NULL DEFAULT 0,
    object_name    varchar(100),
    creator_id     bigint       NOT NULL,
    remove         smallint     NOT NULL DEFAULT 0,
    create_time    timestamptz  NOT NULL DEFAULT now(),
    CONSTRAINT resources_pkey PRIMARY KEY (id)
);

CREATE UNIQUE INDEX idx_folder ON public.resources (parent_id, full_name) NULLS NOT DISTINCT WHERE remove = 0;
CREATE INDEX idx_parent_remove ON public.resources (parent_id, remove);
CREATE UNIQUE INDEX idx_object_name ON public.resources (object_name) WHERE object_name <> '';
CREATE INDEX idx_create_time ON public.resources (create_time DESC) WHERE remove = 0;

CREATE TABLE public.favorites
(
    id          bigint      NOT NULL,
    user_id     bigint      NOT NULL,
    resource_id bigint      NOT NULL,
    create_time timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT favorites_pkey PRIMARY KEY (id)
);

CREATE UNIQUE INDEX idx_favorites_user_resource ON public.favorites (user_id, resource_id);

CREATE TABLE public.recycles
(
    id          bigint      NOT NULL,
    user_id     bigint      NOT NULL,
    resource_id bigint      NOT NULL,
    create_time timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT recycles_pkey PRIMARY KEY (id)
);

CREATE UNIQUE INDEX idx_recycles_user_resource ON public.recycles (user_id, resource_id);
