PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_recipe_ingredient` (
	`recipe_id` text NOT NULL,
	`position` integer NOT NULL,
	`ingredient_id` text NOT NULL,
	`quantity` real,
	`unit_id` text,
	`note` text,
	`group_name` text,
	PRIMARY KEY(`recipe_id`, `position`),
	FOREIGN KEY (`recipe_id`) REFERENCES `recipe`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`ingredient_id`) REFERENCES `ingredient`(`id`) ON UPDATE no action ON DELETE restrict,
	FOREIGN KEY (`unit_id`) REFERENCES `unit`(`id`) ON UPDATE no action ON DELETE restrict,
	CONSTRAINT "recipe_ingredient_position_check" CHECK(typeof("__new_recipe_ingredient"."position") = 'integer' and "__new_recipe_ingredient"."position" >= 0),
	CONSTRAINT "recipe_ingredient_quantity_check" CHECK("__new_recipe_ingredient"."quantity" is null or (typeof("__new_recipe_ingredient"."quantity") in ('integer', 'real') and "__new_recipe_ingredient"."quantity" > 0)),
	CONSTRAINT "recipe_ingredient_unit_check" CHECK("__new_recipe_ingredient"."unit_id" is null or "__new_recipe_ingredient"."quantity" is not null),
	CONSTRAINT "recipe_ingredient_group_name_check" CHECK("__new_recipe_ingredient"."group_name" is null or length(trim("__new_recipe_ingredient"."group_name")) > 0)
);
--> statement-breakpoint
INSERT INTO `__new_recipe_ingredient`("recipe_id", "position", "ingredient_id", "quantity", "unit_id", "note", "group_name") SELECT "recipe_id", "position", "ingredient_id", "quantity", "unit_id", "note", "group_name" FROM `recipe_ingredient`;--> statement-breakpoint
DROP TABLE `recipe_ingredient`;--> statement-breakpoint
ALTER TABLE `__new_recipe_ingredient` RENAME TO `recipe_ingredient`;--> statement-breakpoint
PRAGMA foreign_keys=ON;--> statement-breakpoint
CREATE TABLE `__new_recipe_step` (
	`recipe_id` text NOT NULL,
	`position` integer NOT NULL,
	`text` text NOT NULL,
	`group_name` text,
	PRIMARY KEY(`recipe_id`, `position`),
	FOREIGN KEY (`recipe_id`) REFERENCES `recipe`(`id`) ON UPDATE no action ON DELETE cascade,
	CONSTRAINT "recipe_step_position_check" CHECK(typeof("__new_recipe_step"."position") = 'integer' and "__new_recipe_step"."position" >= 0),
	CONSTRAINT "recipe_step_text_check" CHECK(length(trim("__new_recipe_step"."text")) > 0),
	CONSTRAINT "recipe_step_group_name_check" CHECK("__new_recipe_step"."group_name" is null or length(trim("__new_recipe_step"."group_name")) > 0)
);
--> statement-breakpoint
INSERT INTO `__new_recipe_step`("recipe_id", "position", "text", "group_name") SELECT "recipe_id", "position", "text", "group_name" FROM `recipe_step`;--> statement-breakpoint
DROP TABLE `recipe_step`;--> statement-breakpoint
ALTER TABLE `__new_recipe_step` RENAME TO `recipe_step`;