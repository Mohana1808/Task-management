
pipeline {
    agent any

    options {
        skipDefaultCheckout(true)
        timestamps()
    }

    environment {
        COMPOSE_PROJECT_NAME = 'task-management'
    }

    stages {

        stage('Checkout') {
            steps {
                checkout scm

                echo 'GitHub source code downloaded successfully'
            }
        }

        stage('Validate Project') {
            steps {
                sh '''
                    set -eu

                    test -f docker-compose.yml
                    test -f frontend/Dockerfile
                    test -f backend/Dockerfile
                    test -f frontend/package.json
                    test -f backend/package.json

                    echo "Project files verified"
                '''

                withCredentials([
                    string(
                        credentialsId: 'DB_PASSWORD',
                        variable: 'DB_PASSWORD'
                    )
                ]) {
                    sh 'docker compose config -q'
                }
            }
        }

        stage('Build Docker Images') {
            steps {
                withCredentials([
                    string(
                        credentialsId: 'DB_PASSWORD',
                        variable: 'DB_PASSWORD'
                    )
                ]) {
                    sh '''
                        set -eu

                        docker compose build backend frontend
                    '''
                }
            }
        }

        stage('Deploy Application') {
            steps {
                withCredentials([
                    string(
                        credentialsId: 'DB_PASSWORD',
                        variable: 'DB_PASSWORD'
                    )
                ]) {
                    sh '''
                        set -eu

                        docker compose up -d --no-build
                    '''
                }
            }
        }

        stage('Verify Deployment') {
            steps {
                sh '''
                    set -eu

                    echo "Checking backend..."
                    test "$(docker inspect -f '{{.State.Running}}' task-backend)" = "true"

                    echo "Checking frontend..."
                    test "$(docker inspect -f '{{.State.Running}}' task-frontend)" = "true"

                    echo "Application containers are running"

                    docker compose ps
                '''
            }
        }

stage('Clean Old Docker Images') {
    steps {
        sh '''
            echo "Removing unused dangling images..."
            docker image prune -f
            echo "Docker image cleanup completed"
        '''
    }
}
    }

    post {
        success {
            echo 'Task Management deployment successful!'
        }

        failure {
            echo 'Pipeline failed. Check the console output.'
            sh 'docker compose ps || true'
        }
    }
}
