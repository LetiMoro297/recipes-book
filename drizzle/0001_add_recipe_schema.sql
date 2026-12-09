CREATE TABLE `course` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`position` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `course_name_unique` ON `course` (lower("name"));--> statement-breakpoint
CREATE TABLE `ingredient` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`category_id` text NOT NULL,
	`cost` text NOT NULL,
	`diet` text NOT NULL,
	`description` text,
	`photo` text,
	FOREIGN KEY (`category_id`) REFERENCES `ingredient_category`(`id`) ON UPDATE no action ON DELETE restrict,
	CONSTRAINT "ingredient_cost_check" CHECK("ingredient"."cost" in ('low', 'medium', 'high')),
	CONSTRAINT "ingredient_diet_check" CHECK("ingredient"."diet" in ('vegan', 'vegetarian', 'none'))
);
--> statement-breakpoint
CREATE UNIQUE INDEX `ingredient_name_unique` ON `ingredient` (lower("name"));--> statement-breakpoint
CREATE TABLE `ingredient_allergen` (
	`ingredient_id` text NOT NULL,
	`allergen` text NOT NULL,
	PRIMARY KEY(`ingredient_id`, `allergen`),
	FOREIGN KEY (`ingredient_id`) REFERENCES `ingredient`(`id`) ON UPDATE no action ON DELETE cascade,
	CONSTRAINT "ingredient_allergen_check" CHECK("ingredient_allergen"."allergen" in ('gluten', 'crustaceans', 'eggs', 'fish', 'peanuts', 'soy', 'milk', 'nuts', 'celery', 'mustard', 'sesame', 'sulphites', 'lupin', 'molluscs'))
);
--> statement-breakpoint
CREATE TABLE `ingredient_category` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`position` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `ingredient_category_name_unique` ON `ingredient_category` (lower("name"));--> statement-breakpoint
CREATE TABLE `ingredient_month` (
	`ingredient_id` text NOT NULL,
	`month` integer NOT NULL,
	PRIMARY KEY(`ingredient_id`, `month`),
	FOREIGN KEY (`ingredient_id`) REFERENCES `ingredient`(`id`) ON UPDATE no action ON DELETE cascade,
	CONSTRAINT "ingredient_month_check" CHECK(typeof("ingredient_month"."month") = 'integer' and "ingredient_month"."month" between 1 and 12)
);
--> statement-breakpoint
CREATE TABLE `ingredient_origin` (
	`ingredient_id` text NOT NULL,
	`position` integer NOT NULL,
	`country` text NOT NULL,
	PRIMARY KEY(`ingredient_id`, `position`),
	FOREIGN KEY (`ingredient_id`) REFERENCES `ingredient`(`id`) ON UPDATE no action ON DELETE cascade,
	CONSTRAINT "ingredient_origin_position_check" CHECK(typeof("ingredient_origin"."position") = 'integer' and "ingredient_origin"."position" >= 0),
	CONSTRAINT "ingredient_origin_country_check" CHECK("ingredient_origin"."country" glob '[A-Z][A-Z]')
);
--> statement-breakpoint
CREATE UNIQUE INDEX `ingredient_origin_country_unique` ON `ingredient_origin` (`ingredient_id`,`country`);--> statement-breakpoint
CREATE TABLE `recipe` (
	`id` text PRIMARY KEY NOT NULL,
	`title` text NOT NULL,
	`description` text NOT NULL,
	`servings` integer NOT NULL,
	`prep_minutes` integer NOT NULL,
	`cook_minutes` integer,
	`difficulty` integer NOT NULL,
	`course_id` text NOT NULL,
	`source` text,
	`notes` text,
	`photo` text,
	FOREIGN KEY (`course_id`) REFERENCES `course`(`id`) ON UPDATE no action ON DELETE restrict,
	CONSTRAINT "recipe_servings_check" CHECK(typeof("recipe"."servings") = 'integer' and "recipe"."servings" > 0),
	CONSTRAINT "recipe_prep_minutes_check" CHECK(typeof("recipe"."prep_minutes") = 'integer' and "recipe"."prep_minutes" >= 0),
	CONSTRAINT "recipe_cook_minutes_check" CHECK("recipe"."cook_minutes" is null or (typeof("recipe"."cook_minutes") = 'integer' and "recipe"."cook_minutes" >= 0)),
	CONSTRAINT "recipe_difficulty_check" CHECK(typeof("recipe"."difficulty") = 'integer' and "recipe"."difficulty" between 1 and 5)
);
--> statement-breakpoint
CREATE TABLE `recipe_ingredient` (
	`recipe_id` text NOT NULL,
	`position` integer NOT NULL,
	`ingredient_id` text NOT NULL,
	`quantity` real,
	`unit_id` text,
	`note` text,
	PRIMARY KEY(`recipe_id`, `position`),
	FOREIGN KEY (`recipe_id`) REFERENCES `recipe`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`ingredient_id`) REFERENCES `ingredient`(`id`) ON UPDATE no action ON DELETE restrict,
	FOREIGN KEY (`unit_id`) REFERENCES `unit`(`id`) ON UPDATE no action ON DELETE restrict,
	CONSTRAINT "recipe_ingredient_position_check" CHECK(typeof("recipe_ingredient"."position") = 'integer' and "recipe_ingredient"."position" >= 0),
	CONSTRAINT "recipe_ingredient_quantity_check" CHECK("recipe_ingredient"."quantity" is null or (typeof("recipe_ingredient"."quantity") in ('integer', 'real') and "recipe_ingredient"."quantity" > 0)),
	CONSTRAINT "recipe_ingredient_unit_check" CHECK("recipe_ingredient"."unit_id" is null or "recipe_ingredient"."quantity" is not null)
);
--> statement-breakpoint
CREATE TABLE `recipe_step` (
	`recipe_id` text NOT NULL,
	`position` integer NOT NULL,
	`text` text NOT NULL,
	PRIMARY KEY(`recipe_id`, `position`),
	FOREIGN KEY (`recipe_id`) REFERENCES `recipe`(`id`) ON UPDATE no action ON DELETE cascade,
	CONSTRAINT "recipe_step_position_check" CHECK(typeof("recipe_step"."position") = 'integer' and "recipe_step"."position" >= 0),
	CONSTRAINT "recipe_step_text_check" CHECK(length(trim("recipe_step"."text")) > 0)
);
--> statement-breakpoint
CREATE TABLE `recipe_tool` (
	`recipe_id` text NOT NULL,
	`position` integer NOT NULL,
	`tool_id` text NOT NULL,
	PRIMARY KEY(`recipe_id`, `position`),
	FOREIGN KEY (`recipe_id`) REFERENCES `recipe`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`tool_id`) REFERENCES `tool`(`id`) ON UPDATE no action ON DELETE restrict,
	CONSTRAINT "recipe_tool_position_check" CHECK(typeof("recipe_tool"."position") = 'integer' and "recipe_tool"."position" >= 0)
);
--> statement-breakpoint
CREATE UNIQUE INDEX `recipe_tool_tool_unique` ON `recipe_tool` (`recipe_id`,`tool_id`);--> statement-breakpoint
CREATE TABLE `tool` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `tool_name_unique` ON `tool` (lower("name"));--> statement-breakpoint
CREATE TABLE `unit` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `unit_name_unique` ON `unit` (lower("name"));