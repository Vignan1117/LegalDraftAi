"""
LegalDraft AI Training Script

This script demonstrates the efficient training process for the LegalDraft AI system
using legal datasets. It includes data preprocessing, model training, and evaluation.
"""

import os
import json
import torch
import torch.nn as nn
from torch.utils.data import DataLoader, Dataset
from transformers import AutoTokenizer, AutoModel
import numpy as np
from tqdm import tqdm
import logging

# Set up logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class LegalDataset(Dataset):
    """
    Dataset class for legal documents
    """
    def __init__(self, data_path, tokenizer, max_length=512):
        self.tokenizer = tokenizer
        self.max_length = max_length
        self.data = self.load_data(data_path)
    
    def load_data(self, data_path):
        """
        Load and preprocess legal dataset
        """
        logger.info(f"Loading data from {data_path}")
        
        # In a real implementation, this would load from the actual dataset
        # For demonstration, we'll create sample data
        sample_data = [
            {
                "text": "This Non-Disclosure Agreement ('Agreement') is entered into on [DATE] between [PARTY_A] ('Disclosing Party') and [PARTY_B] ('Receiving Party').",
                "labels": [1, 0, 0, 0, 0],  # Example multi-class labels
                "task": "classification"
            },
            {
                "text": "The Receiving Party agrees to hold all Confidential Information in strict confidence and to not disclose such information to third parties without prior written consent.",
                "labels": [0, 1, 0, 0, 0],
                "task": "classification"
            },
            {
                "text": "For purposes of this Agreement, 'Confidential Information' includes, but is not limited to, proprietary business information, trade secrets, and technical data.",
                "labels": [0, 0, 1, 0, 0],
                "task": "classification"
            }
        ]
        
        processed_data = []
        for item in sample_data:
            encoded = self.tokenizer(
                item["text"],
                truncation=True,
                padding="max_length",
                max_length=self.max_length,
                return_tensors="pt"
            )
            
            processed_item = {
                "input_ids": encoded["input_ids"].squeeze(0),
                "attention_mask": encoded["attention_mask"].squeeze(0),
                "labels": torch.tensor(item["labels"], dtype=torch.float),
                "task": item["task"]
            }
            processed_data.append(processed_item)
        
        logger.info(f"Loaded {len(processed_data)} examples")
        return processed_data
    
    def __len__(self):
        return len(self.data)
    
    def __getitem__(self, idx):
        return self.data[idx]

class LegalBERTModel(nn.Module):
    """
    LegalBERT model for legal document processing
    """
    def __init__(self, num_classes=5, dropout_rate=0.1):
        super(LegalBERTModel, self).__init__()
        
        # Use a pre-trained BERT model as base
        self.bert = AutoModel.from_pretrained('bert-base-uncased')
        self.dropout = nn.Dropout(dropout_rate)
        
        # Classification head
        self.classifier = nn.Sequential(
            nn.Linear(self.bert.config.hidden_size, 512),
            nn.ReLU(),
            self.dropout,
            nn.Linear(512, 256),
            nn.ReLU(),
            self.dropout,
            nn.Linear(256, num_classes)
        )
    
    def forward(self, input_ids, attention_mask=None):
        outputs = self.bert(input_ids=input_ids, attention_mask=attention_mask)
        
        # Use the pooled output for classification
        pooled_output = outputs.pooler_output
        output = self.classifier(pooled_output)
        
        return output

def train_model(model, train_loader, val_loader, epochs=3, learning_rate=2e-5):
    """
    Train the LegalBERT model
    """
    device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
    model.to(device)
    
    # Define optimizer and loss function
    optimizer = torch.optim.AdamW(model.parameters(), lr=learning_rate)
    criterion = nn.BCEWithLogitsLoss()
    
    # Learning rate scheduler
    scheduler = torch.optim.lr_scheduler.StepLR(optimizer, step_size=1, gamma=0.8)
    
    logger.info("Starting training...")
    
    for epoch in range(epochs):
        model.train()
        total_train_loss = 0
        
        # Training loop
        for batch in tqdm(train_loader, desc=f"Epoch {epoch+1}/{epochs}"):
            input_ids = batch["input_ids"].to(device)
            attention_mask = batch["attention_mask"].to(device)
            labels = batch["labels"].to(device)
            
            optimizer.zero_grad()
            
            outputs = model(input_ids=input_ids, attention_mask=attention_mask)
            loss = criterion(outputs, labels)
            
            loss.backward()
            torch.nn.utils.clip_grad_norm_(model.parameters(), max_norm=1.0)
            optimizer.step()
            
            total_train_loss += loss.item()
        
        avg_train_loss = total_train_loss / len(train_loader)
        
        # Validation loop
        model.eval()
        total_val_loss = 0
        correct_predictions = 0
        total_predictions = 0
        
        with torch.no_grad():
            for batch in val_loader:
                input_ids = batch["input_ids"].to(device)
                attention_mask = batch["attention_mask"].to(device)
                labels = batch["labels"].to(device)
                
                outputs = model(input_ids=input_ids, attention_mask=attention_mask)
                loss = criterion(outputs, labels)
                total_val_loss += loss.item()
                
                # Calculate accuracy
                predictions = torch.sigmoid(outputs) > 0.5
                correct_predictions += (predictions == labels).float().sum().item()
                total_predictions += labels.numel()
        
        avg_val_loss = total_val_loss / len(val_loader)
        accuracy = correct_predictions / total_predictions
        
        logger.info(f"Epoch {epoch+1}: Train Loss: {avg_train_loss:.4f}, "
                   f"Val Loss: {avg_val_loss:.4f}, Accuracy: {accuracy:.4f}")
        
        # Step scheduler
        scheduler.step()
    
    return model

def evaluate_model(model, test_loader):
    """
    Evaluate the trained model
    """
    device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
    model.eval()
    
    correct_predictions = 0
    total_predictions = 0
    all_predictions = []
    all_labels = []
    
    with torch.no_grad():
        for batch in test_loader:
            input_ids = batch["input_ids"].to(device)
            attention_mask = batch["attention_mask"].to(device)
            labels = batch["labels"].to(device)
            
            outputs = model(input_ids=input_ids, attention_mask=attention_mask)
            predictions = torch.sigmoid(outputs) > 0.5
            
            correct_predictions += (predictions == labels).float().sum().item()
            total_predictions += labels.numel()
            
            all_predictions.extend(predictions.cpu().numpy())
            all_labels.extend(labels.cpu().numpy())
    
    accuracy = correct_predictions / total_predictions
    logger.info(f"Final Test Accuracy: {accuracy:.4f}")
    
    return accuracy, all_predictions, all_labels

def main():
    """
    Main training function
    """
    logger.info("Initializing LegalDraft AI Training")
    
    # Initialize tokenizer
    tokenizer = AutoTokenizer.from_pretrained('bert-base-uncased')
    if tokenizer.pad_token is None:
        tokenizer.pad_token = tokenizer.eos_token
    
    # Create datasets
    train_dataset = LegalDataset("./dummy_train_data", tokenizer)
    val_dataset = LegalDataset("./dummy_val_data", tokenizer)
    test_dataset = LegalDataset("./dummy_test_data", tokenizer)
    
    # Create data loaders
    train_loader = DataLoader(train_dataset, batch_size=8, shuffle=True)
    val_loader = DataLoader(val_dataset, batch_size=8, shuffle=False)
    test_loader = DataLoader(test_dataset, batch_size=8, shuffle=False)
    
    # Initialize model
    model = LegalBERTModel(num_classes=5)
    
    # Train model
    trained_model = train_model(model, train_loader, val_loader, epochs=3)
    
    # Evaluate model
    accuracy, predictions, labels = evaluate_model(trained_model, test_loader)
    
    # Save model
    output_dir = "./legaldraft_ai_model"
    os.makedirs(output_dir, exist_ok=True)
    
    model_path = os.path.join(output_dir, "legaldraft_ai.pt")
    torch.save(trained_model.state_dict(), model_path)
    
    tokenizer_path = os.path.join(output_dir, "tokenizer")
    tokenizer.save_pretrained(tokenizer_path)
    
    logger.info(f"Model saved to {model_path}")
    logger.info(f"Training completed successfully with accuracy: {accuracy:.4f}")

if __name__ == "__main__":
    main()