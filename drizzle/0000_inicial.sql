CREATE TABLE `consentimentos` (
	`id` int AUTO_INCREMENT NOT NULL,
	`lead_id` char(36) NOT NULL,
	`versao_politica` varchar(40) NOT NULL,
	`aceito_em` datetime(3) NOT NULL,
	`ip_hash` char(64) NOT NULL,
	CONSTRAINT `consentimentos_id` PRIMARY KEY(`id`),
	CONSTRAINT `consentimentos_lead_id_unique` UNIQUE(`lead_id`)
);
--> statement-breakpoint
CREATE TABLE `leads` (
	`id` char(36) NOT NULL,
	`tipo` enum('revenda','industria') NOT NULL,
	`nome` varchar(120) NOT NULL,
	`empresa` varchar(120) NOT NULL,
	`tipo_negocio` enum('loja','escola','academia','clube','industria','outro') NOT NULL,
	`cidade` varchar(120) NOT NULL,
	`whatsapp` varchar(20) NOT NULL,
	`email` varchar(254),
	`cnpj` char(14),
	`mensagem` text,
	`origem` varchar(500) NOT NULL,
	`status` enum('novo','em contato','virou cliente','descartado') NOT NULL DEFAULT 'novo',
	`criado_em` datetime(3) NOT NULL,
	`notificado_em` datetime(3),
	CONSTRAINT `leads_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `limite_envios` (
	`chave` char(64) NOT NULL,
	`janela` datetime(3) NOT NULL,
	`contagem` int NOT NULL DEFAULT 1,
	CONSTRAINT `limite_envios_chave_janela_pk` PRIMARY KEY(`chave`,`janela`)
);
--> statement-breakpoint
ALTER TABLE `consentimentos` ADD CONSTRAINT `consentimentos_lead_id_leads_id_fk` FOREIGN KEY (`lead_id`) REFERENCES `leads`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX `leads_criado_em` ON `leads` (`criado_em`);--> statement-breakpoint
CREATE INDEX `limite_envios_janela` ON `limite_envios` (`janela`);