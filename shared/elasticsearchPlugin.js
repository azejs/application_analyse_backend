const elasticsearchService = require('../config/elasticsearch');

/**
 * Mongoose plugin that automatically syncs documents with ElasticSearch.
 * Adds post-save (index) and post-findOneAndDelete (remove) hooks.
 *
 * @param {mongoose.Schema} schema
 * @param {{ indexName: string }} options - ElasticSearch index name for this model
 */
function elasticsearchPlugin(schema, { indexName }) {
  schema.post('save', async (doc) => {
    try {
      await elasticsearchService.indexDocument(
        indexName,
        doc._id.toString(),
        doc.toObject(),
      );
      console.info(`${indexName}: ${doc._id} indexed in ElasticSearch.`);
    } catch (error) {
      console.error(`${indexName}: ElasticSearch indexing error:`, error.message);
    }
  });

  schema.post('findOneAndDelete', async (doc) => {
    if (doc) {
      try {
        await elasticsearchService.deleteDocument(indexName, doc._id.toString());
        console.info(`${indexName}: ${doc._id} removed from ElasticSearch.`);
      } catch (error) {
        console.error(`${indexName}: ElasticSearch deletion error:`, error.message);
      }
    }
  });
}

module.exports = elasticsearchPlugin;
