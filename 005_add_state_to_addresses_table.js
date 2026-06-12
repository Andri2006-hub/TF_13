exports.up = function(knex) {
  return knex.schema.table('addresses', function(table) {
    table.string('state').nullable();
  });
};

exports.down = function(knex) {
  return knex.schema.table('addresses', function(table) {
    table.dropColumn('state');
  });
};
