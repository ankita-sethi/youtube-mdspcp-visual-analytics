from flask import Flask, request, jsonify
from flask_cors import CORS, cross_origin
import pandas as pd
from sklearn.cluster import KMeans
from sklearn.preprocessing import StandardScaler
import numpy as np
from sklearn.decomposition import PCA
import math
from sklearn.manifold import MDS
import random

application = Flask(__name__)
CORS(application)  # Enable CORS

application.config['JSON_SORT_KEYS'] = False


@application.route('/calculate_PCA', methods=['GET'])
@cross_origin()
def calculate_PCA():
    dataset = pd.read_csv("./youtube_data.csv")
    pca_nona_df = dataset.drop(['rank', 'youtuber', 'title',
       'country', 'channel_type', 'country_rank', 'channel_type_rank',
     'created_month'], axis=1)
    scaler = StandardScaler()
    pca_std = scaler.fit_transform(pca_nona_df)
    pca = PCA()
    pca.fit_transform(pca_std)
    output = pd.DataFrame([], columns=['x', 'y'])
    output['x'] = list(np.arange(1, pca.n_components_ + 1, step=1))
    output['y'] = list(pca.explained_variance_ratio_)
    return jsonify({'data': output.to_dict('records')})

@application.route('/table_loading', methods=['POST'])
@cross_origin()
def table_loading():
    if request.is_json:
        data = request.json
        idi = data.get('idi')
        data = pd.read_csv("./youtube_data.csv")
        data = data.drop(['rank', 'youtuber', 'title',
       'country', 'channel_type', 'country_rank', 'channel_type_rank',
     'created_month'], axis=1)
        column_names = data.columns
        scaled_data = StandardScaler().fit_transform(data)
        data = pd.DataFrame(scaled_data, columns=column_names)
        pca_func = PCA()
        pca_func.fit_transform(data)
        if idi is not None and isinstance(idi, int) and idi > 0:
            output = pd.DataFrame(data=pca_func.components_.T[:, :idi], columns=["PC-"+str(i+1) for i in range(idi)])
        else:
            output = pd.DataFrame(data=pca_func.components_.T, columns=["PC-"+str(i+1) for i in range(pca_func.n_components_)])

        output.insert(loc=0, column='Attr', value=column_names)

        output['PCA Loading'] = output.drop(['Attr'], axis=1).apply(np.square).sum(axis=1).pow(1./2)

        PCAsort = output.sort_values(by=['PCA Loading'], ascending=False)[:4]
        
        return jsonify({'data': PCAsort.to_dict('records')})
    else:
        return jsonify({'error': 'Invalid request format'}), 400

@application.route('/scatter_plot_matrix', methods=['GET'])
@cross_origin()
def scatter_plot_data():
    data = pd.read_csv("./youtube_data.csv")
    data = data.drop(['rank', 'youtuber', 'title',
       'country', 'channel_type', 'country_rank', 'channel_type_rank',
     'created_month'], axis=1)
    kmeans = KMeans(n_clusters=4).fit(data)
    data['clusters'] = kmeans.labels_
    return jsonify({'data': data.to_dict('records')})

@application.route('/bi_plot', methods=['POST'])
@cross_origin()
def bi_plot():
    req1 = request.json
    kValue = req1.get('kValue')
    data = pd.read_csv("./youtube_data.csv")
    data = data.drop(['rank', 'youtuber', 'title',
       'country', 'channel_type', 'country_rank', 'channel_type_rank',
     'created_month'], axis=1)
    listData = list(data)
    kmeans = KMeans(n_clusters=kValue)
    kmeans = kmeans.fit(data)
    data['clusters'] = kmeans.labels_
    datapca = data.drop(["clusters"],axis=1)
    datapca = StandardScaler().fit_transform(datapca)
    pca_func = PCA(n_components=2)
    pcaData = pca_func.fit_transform(datapca)
    number = math.ceil(data.shape[0])
    pcaData = np.append(pcaData, data['clusters'].values.reshape(number, 1), axis=1)
    output = pd.DataFrame(pcaData,columns=['x','y','cluster'])
    output2 = pd.DataFrame(data=pca_func.components_.T, columns=['PC1','PC2'])
    output2.insert(loc=0, column='Attr', value=listData)
    return jsonify({'data' : output.to_dict('records'), 'components' : output2.to_dict('records')})

@application.route('/scree_elbow', methods=['GET'])
@cross_origin()
def scree_elbow():
    df = pd.read_csv("./youtube_data.csv")
    df = df.drop(['rank', 'youtuber', 'title',
                  'country', 'channel_type', 'country_rank', 'channel_type_rank', 'created_month'], axis=1)
    pca_std = StandardScaler().fit_transform(df)
    n_components = min(df.shape[0], df.shape[1])
    pca_func = PCA(n_components=n_components)
    pca_result = pca_func.fit_transform(pca_std)
    output = pd.DataFrame({'x': range(1, n_components + 1), 'y': pca_func.explained_variance_})
    
    return jsonify({'data': output.to_dict('records')})

@application.route('/MDSforData', methods = ['POST'])
@cross_origin()
def MDSforData():
    if request.method == 'POST':
        json_data = request.get_json()
        if json_data and 'kValue' in json_data:
            k_value = json_data['kValue']
            data = pd.read_csv('./youtube_data.csv')
            data = data.drop(['rank', 'youtuber', 'title',
                        'country', 'channel_type', 'country_rank', 'channel_type_rank', 'created_month'], axis=1)
            kmeans = KMeans(n_clusters=k_value)
            kmeans = kmeans.fit(data)
            data['clusters'] = kmeans.labels_
            
            # Calculate sample sizes for each cluster
            # total_samples = data.shape[0]
            cluster_sizes = [len(data[data['clusters'] == i]) for i in range(k_value)]
            sample_sizes = [math.ceil(size / 3.5) for size in cluster_sizes]
            
            # Sample from each cluster
            sampled_clusters = []
            for cluster_num in range(k_value):
                cluster_data = data[data['clusters'] == cluster_num]
                sample_size = sample_sizes[cluster_num]
                sampled_clusters.append(cluster_data.sample(min(sample_size, len(cluster_data)), replace=False))
            
            # Concatenate sampled clusters
            data = pd.concat(sampled_clusters, ignore_index=True)
            
            # Perform MDS
            datamds = data.drop(["clusters"], axis=1)
            datamds = StandardScaler().fit_transform(datamds)
            mds_func = MDS(n_components=2, dissimilarity="euclidean")
            mdsData = mds_func.fit_transform(datamds)
            
            # Combine MDS data with cluster labels
            mdsData = np.concatenate((mdsData, data['clusters'].values.reshape(-1, 1)), axis=1)
            
            # Create output dataframe
            output = pd.DataFrame(mdsData, columns=['x', 'y', 'cluster'])
            
            return jsonify({'data': output.to_dict('records')})
        else:
            return jsonify({'error': 'No or invalid "post" key found in JSON data'})
constant_dim_value = np.array([[random.uniform(0, 1), random.uniform(0, 1)] for _ in range(8)])
@application.route('/MDSforCorrelation',methods = ['GET'])
@cross_origin()
def MDSforCorrelation():
    data = pd.read_csv('./youtube_data.csv')
    data = data.drop(['rank', 'youtuber', 'title',
                      'country', 'channel_type', 'country_rank', 'channel_type_rank', 'created_month'], axis=1)
    listData = list(data)
    corrmat = data.corr()
    corr_dmatrix = 1 - abs(corrmat)
    mdsCorrelation = MDS(n_components=2, dissimilarity='euclidean', random_state=0).fit(corr_dmatrix).embedding_

    # Add small random noise to avoid points colliding or being too close

    mdsCorrelation += constant_dim_value

    output = pd.DataFrame(mdsCorrelation, columns=['x', 'y'])
    output.insert(loc=0, column='Attr', value=listData)
    return jsonify({'data': output.to_dict('records')})

@application.route('/PcpData', methods = ['POST'])
@cross_origin()
def PcpData():
    if request.method == 'POST':
        json_data = request.get_json()
        if json_data and 'post' in json_data and 'kValue' in json_data:
            post_data = json_data['post']
            k_value = json_data['kValue']
            data_1 = pd.read_csv('./youtube_data.csv')
            columns_to_drop = ['rank', 'youtuber', 'title',
                  'country', 'channel_type', 'country_rank', 'channel_type_rank', 'created_month']
            data = data_1.drop(columns_to_drop, axis=1)

            # Perform KMeans clustering
            kmeans = KMeans(n_clusters=k_value)
            kmeans.fit(data)
            data_1['clusters'] = kmeans.labels_
            data_1 = data_1.drop(['rank', 'youtuber', 'title',
                  'country_rank', 'channel_type_rank', 'created_month'], axis=1)

            # Sample data for each cluster
            number = math.ceil(data.shape[0] / 3.5)
            clustered_data = []
            for cluster_num in range(k_value):
                cluster = data_1[data_1['clusters'] == cluster_num].sample(min(number // 2, 
                                                                                len(data_1[data_1['clusters'] == cluster_num])),
                                                                            replace=False)
                clustered_data.append(cluster)

            # Concatenate sampled clusters
            data_1 = pd.concat(clustered_data, ignore_index=True)
            post_data.append('clusters')
            data_1 = data_1[post_data]
            return jsonify({'data': data_1.to_dict('records')})

        else:
            return jsonify({'error': 'No or invalid "post" key found in JSON data'})

if __name__ == "__main__":
    application.run(debug=True, port=5000)